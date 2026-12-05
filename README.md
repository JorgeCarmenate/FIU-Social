# FIU Social

A social platform for Florida International University students to connect with each other and with campus organizations. Built as a team class project.

## Features

- Sign-up restricted to `@fiu.edu` addresses, with email verification
- Login with JWT access and refresh tokens
- Optional two-factor authentication by emailed code, with backup codes
- Password reset by email and password change
- Account deactivation and scheduled deletion
- User profiles with profile and cover photos
- Follow other students and join organizations
- Chatbot that answers FIU questions from a document set (retrieval-augmented generation)

## Tech stack

- **Client:** React, Vite, React Router, Tailwind CSS
- **Server:** Node.js, Express, MongoDB with Mongoose, JSON Web Tokens, bcryptjs, Multer, Nodemailer
- **Chatbot:** Python, FastAPI, sentence-transformers, Llama 2 7B Chat (GGUF) through ctransformers

## Running locally

You need Node.js (20.19+ or 22.12+), a MongoDB database, and a Gmail account with an app password for sending email.

### Server

Create `server/.env` with these variables:

```
MONGODB_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
EMAIL_USER=
EMAIL_PASSWORD=
CLIENT_URL=http://localhost:5173
PORT=4000
```

Then:

```
cd server
npm install
npm run server
```

### Client

```
cd client
npm install
npm run dev
```

The client expects the API at `http://localhost:4000/api`.

### Chatbot (optional)

The model file and document set are not included in this repository. To run the chatbot, supply:

- `llama-2-7b-chat.Q4_K_M.gguf` in `rag_server/models/`
- `all_text_chunked.jsonl` in `rag_server/` (one JSON object per line with `text`, `filename` and `page`)

Then:

```
cd rag_server
pip install fastapi uvicorn numpy sentence-transformers ctransformers
uvicorn main:app --port 8001
```

## Team

- Pierson Mandell: Team Lead
- Jernai Bennett: Product Owner
- Jeffrey Berdeal
- Jorge Carmenate
- Euikyun Ko

### Jorge Carmenate's contributions

Extended the team's sign-up and login system with:

- Two-factor authentication and backup codes
- Refresh tokens and logout
- Forgot-password, reset-password and change-password flows
- Resending the verification email
- Account deactivation and deletion
