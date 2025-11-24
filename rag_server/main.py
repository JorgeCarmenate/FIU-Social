import os
import json
from typing import List, Optional

from fastapi import FastAPI
from pydantic import BaseModel

import numpy as np
from sentence_transformers import SentenceTransformer
from ctransformers import AutoModelForCausalLM

# ---------- Paths / Config ----------
MODEL_FILE = "llama-2-7b-chat.Q4_K_M.gguf"
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", MODEL_FILE)

JSONL_PATH = os.getenv("JSONL_PATH", "all_text_chunked.jsonl")

# ---------- FastAPI app ----------
app = FastAPI(title="FIU RAG Chatbot")

# ---------- Data models ----------
class ChatRequest(BaseModel):
    message: str

class Citation(BaseModel):
    filename: str
    page: int
    chunk_id: Optional[int] = None

class ChatResponse(BaseModel):
    reply: str
    citations: List[Citation]

# ---------- Embedding model & in-memory store ----------
print("Loading SentenceTransformer embedder...")
embedder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

DOC_EMBS: Optional[np.ndarray] = None
DOC_TEXTS: List[str] = []
DOC_METAS: List[dict] = []

def load_corpus():
    """
    Load all_text_chunked.jsonl into memory and precompute embeddings.
    """
    global DOC_EMBS, DOC_TEXTS, DOC_METAS

    if not os.path.exists(JSONL_PATH):
        print(f"[WARN] JSONL file not found at {JSONL_PATH}. RAG context will be empty.")
        DOC_EMBS = np.zeros((0, 384), dtype="float32")
        DOC_TEXTS = []
        DOC_METAS = []
        return

    texts: List[str] = []
    metas: List[dict] = []

    print(f"Loading chunks from {JSONL_PATH}...")
    with open(JSONL_PATH, "r", encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            text = (rec.get("text") or "").strip()
            if not text:
                continue
            texts.append(text)
            metas.append(
                {
                    "filename": rec["filename"],
                    "page": rec["page"],
                    "chunk_id": rec.get("chunk_id", 1),
                }
            )

    print(f"Encoding {len(texts)} chunks into embeddings...")
    all_embs = []
    batch_size = 64
    for i in range(0, len(texts), batch_size):
        batch = texts[i : i + batch_size]
        embs = embedder.encode(batch, convert_to_numpy=True)
        all_embs.append(embs)

    emb_matrix = np.vstack(all_embs).astype("float32")

    # Normalize to unit length for cosine similarity
    norms = np.linalg.norm(emb_matrix, axis=1, keepdims=True)
    norms[norms == 0] = 1e-8
    emb_matrix = emb_matrix / norms

    DOC_EMBS = emb_matrix
    DOC_TEXTS = texts
    DOC_METAS = metas

    print(f"In-memory corpus loaded. Total chunks: {len(DOC_TEXTS)}")

load_corpus()

# ---------- Load Llama-2 model ----------
print("Loading Llama-2-7B-Chat GGUF model (this may take a bit)...")

llm = AutoModelForCausalLM.from_pretrained(
    MODEL_PATH,
    model_type="llama",
    gpu_layers=30,         # adjust if needed for VRAM
    context_length=1024,
    max_new_tokens=256,
    temperature=0.2,
    repetition_penalty=1.1,
)

print("Model loaded successfully.")

# ---------- RAG helper functions ----------
def retrieve_context(query: str, k: int = 3):
    """Retrieve top-k similar chunks from memory."""
    if DOC_EMBS is None or DOC_EMBS.shape[0] == 0:
        return "", []

    q_vec = embedder.encode([query], convert_to_numpy=True)[0].astype("float32")
    q_norm = np.linalg.norm(q_vec)
    if q_norm == 0:
        q_norm = 1e-8
    q_vec = q_vec / q_norm

    scores = DOC_EMBS @ q_vec  # cosine similarity

    top_idx = np.argsort(scores)[::-1][:k]

    context_blocks = []
    citations = []

    for idx in top_idx:
        context_blocks.append(DOC_TEXTS[idx])
        meta = DOC_METAS[idx]
        citations.append(
            Citation(
                filename=meta["filename"],
                page=meta["page"],
                chunk_id=meta.get("chunk_id"),
            )
        )

    return "\n\n---\n\n".join(context_blocks), citations


def build_llama2_chat_prompt(question: str, context: str) -> str:
    """Single-turn chat prompt — stable, clean, high-quality answers."""
    system = (
        "You are an FIU assistant. Answer using ONLY the provided context. "
        "If the answer is not in the context, say you don't know and suggest "
        "who to contact at FIU for help. Do not guess or invent policies."
    )

    user_block = (
        f"Context:\n{context}\n\n"
        f"Question: {question}\n"
        f"Answer clearly with citations like (filename p#)."
    )

    return f"<<SYS>>\n{system}\n<</SYS>>\n\n[INST] {user_block} [/INST]"


# ---------- API endpoint (single-turn RAG) ----------
@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    """Each question is independent. No conversation memory."""
    question = req.message

    # Retrieve context
    context, citations = retrieve_context(question, k=3)

    # Build prompt without history
    prompt = build_llama2_chat_prompt(question, context)

    # Generate answer (single-turn)
    answer = llm(prompt)

    return ChatResponse(reply=answer, citations=citations)