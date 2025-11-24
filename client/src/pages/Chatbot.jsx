// client/src/pages/Chatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { sendChatMessage } from '../utils/api';

const Chatbot = () => {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm the FIU AI assistant. Ask me questions about FIU using the uploaded documents, and I'll answer with citations.",
      citations: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const bottomRef = useRef(null);

  const scrollToBottom = () => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleChipClick = (text) => {
    setInput(text);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');

    // Add user message locally
    const newMessages = [
      ...messages,
      { role: 'user', content: trimmed, citations: [] },
    ];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // History is still sent but the backend ignores it now (single-turn RAG)
      const historyPayload = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const data = await sendChatMessage(trimmed, historyPayload);
      const { reply, citations } = data;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply,
          citations: citations || [],
        },
      ]);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Something went wrong with the chatbot.');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Sorry, I had trouble answering that based on the documents. Please try again in a moment.',
          citations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-card">
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-header-main">
            <div className="chatbot-icon">
              <MessageCircle size={22} />
            </div>
            <div className="chatbot-header-text">
              <h1>FIU AI Assistant</h1>
              <p>
                Logged in as{' '}
                {currentUser?.full_name || currentUser?.email || 'student'}
              </p>
            </div>
          </div>
          <div className="chatbot-badge">
            <Sparkles size={16} />
            <span>Powered by FIU documents</span>
          </div>
        </div>

        {/* Body */}
        <div className="chatbot-body">
          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={idx}
                  className={
                    'chatbot-message ' +
                    (isUser
                      ? 'chatbot-message-user'
                      : 'chatbot-message-assistant')
                  }
                >
                  <div className="chatbot-message-bubble">
                    {msg.content}
                    {!isUser && msg.citations && msg.citations.length > 0 && (
                      <div className="chatbot-citations">
                        Sources:{' '}
                        {msg.citations
                          .map((c) => {
                            const base = `${c.filename} p${c.page}`;
                            return c.chunk_id
                              ? `${base} (chunk ${c.chunk_id})`
                              : base;
                          })
                          .join('; ')}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="chatbot-message chatbot-message-assistant">
                <div className="chatbot-message-bubble chatbot-message-loading">
                  <Loader2 className="chatbot-loading-icon" />
                  Thinking with FIU docs…
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error */}
          {errorMsg && (
            <div className="chatbot-error-banner">{errorMsg}</div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="chatbot-input-bar">
            <input
              type="text"
              className="chatbot-input"
              placeholder="Ask about FIU policies, resources, or anything in your documents..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <Loader2 className="chatbot-send-icon chatbot-send-icon-loading" />
              ) : (
                <>
                  <Send className="chatbot-send-icon" />
                  <span>Send</span>
                </>
              )}
            </button>
          </form>

          {/* Suggested prompts */}
          <div className="chatbot-suggestions">
            <p className="chatbot-suggestions-label">Try asking:</p>
            <div className="chatbot-suggestions-row">
              <button
                type="button"
                className="chatbot-chip"
                onClick={() =>
                  handleChipClick('How do I apply to the Honors College?')
                }
              >
                Honors College application
              </button>
              <button
                type="button"
                className="chatbot-chip"
                onClick={() =>
                  handleChipClick('What research opportunities exist for engineers?')
                }
              >
                Engineering research
              </button>
              <button
                type="button"
                className="chatbot-chip"
                onClick={() =>
                  handleChipClick('What clubs are available for CS majors?')
                }
              >
                Clubs for my major
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;