// server/routes/chatbotRoutes.js
import express from 'express';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/chatbot
 * Body: { message: string, history: [{ role: "user"|"assistant", content: string }] }
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Call the local Python RAG server
    const pyResponse = await fetch('http://localhost:8001/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history: history || [],
      }),
    });

    const data = await pyResponse.json();

    if (!pyResponse.ok) {
      console.error('Python RAG error:', data);
      return res.status(500).json({ error: 'Chatbot backend error' });
    }

    // data should look like: { reply: string, citations: [...] }
    return res.json(data);
  } catch (error) {
    console.error('Error in /api/chatbot:', error);
    return res.status(500).json({ error: 'Server error talking to chatbot' });
  }
});

export default router;