import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { novaSystemPrompt } from './novaPrompt.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 requests per `window` (here, per minute)
  message: 'Too many requests from this IP, please try again after a minute'
});

app.use('/api/', apiLimiter);

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    model: 'axon-v2',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/clear', (req, res) => {
  // In a real app with persistent memory, you would clear the user's session history here.
  // Since we're keeping state mostly on the client side for this demo, we just acknowledge.
  res.status(200).json({ message: 'Conversation cleared' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, subject } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const apiUrl = process.env.ANTIGRAVITY_API_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
    const apiKey = process.env.ANTIGRAVITY_API_KEY;

    if (!apiKey || apiKey === 'your_key_here' || apiKey === 'your_gemini_api_key_here') {
      return res.status(500).json({ error: 'API key not configured. Add ANTIGRAVITY_API_KEY to your .env file.' });
    }

    // Set headers for SSE (Server-Sent Events)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');



    // Prepend system prompt
    const subjectInstruction = subject && subject !== 'All'
      ? `\n\nThe user has selected "${subject}" as their focus area. Tailor your response specifically to ${subject} concepts. Keep all examples and code in that domain.`
      : '';
    const systemMessage = {
      role: 'system',
      content: `${novaSystemPrompt}${subjectInstruction}`
    };

    const payload = {
      model: 'gemini-2.5-flash', 
      messages: [systemMessage, ...messages],
      stream: true,
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', errorData);
      // Since headers are already sent, we just end the stream with an error message
      res.write(`\n\n**API Error:** Failed to fetch from AI backend. Status: ${response.status}`);
      res.end();
      return;
    }

    // Parse and forward the SSE stream — extract only the text content from each chunk
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = ""; // holds incomplete lines between chunks

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Process all complete lines in the buffer
      const lines = buffer.split("\n");
      // Keep the last (possibly incomplete) line in the buffer
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();

        // Skip empty lines and the [DONE] sentinel
        if (!trimmed || trimmed === "data: [DONE]") continue;

        // Every content line starts with "data: "
        if (trimmed.startsWith("data: ")) {
          const jsonStr = trimmed.slice(6); // strip the "data: " prefix
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed?.choices?.[0]?.delta?.content;
            if (content) {
              res.write(content); // send only the clean text
            }
          } catch (e) {
            // Malformed JSON line — skip silently
          }
        }
      }
    }

    res.end();

  } catch (error) {
    console.error('Chat endpoint error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.end();
    }
  }
});

app.listen(port, () => {
  console.log(`AXON server running on port ${port}`);
});
