const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

// Load .env in development if present
dotenv.config();

// The server reads GEMINI_API_KEY from the environment. Do NOT hardcode the API key.
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(express.json());

// Configure CORS to only allow configured origins (use comma-separated list in ALLOWED_ORIGINS)
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (e.g., curl, server-to-server)
    if (!origin) return cb(null, true);
    if (allowedOrigins.length === 0) return cb(null, true); // dev: allow any origin if none configured
    if (allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  }
}));
const path = require('path');

// Serve static files (so you can open http://localhost:3000 and use the chatbot)
app.use(express.static(path.join(__dirname)));

if (!process.env.GEMINI_API_KEY) {
  console.warn('⚠️  Warning: GEMINI_API_KEY is not set. The /api/generate endpoint will fail until the key is provided.');
} else {
  console.log('✅ GEMINI_API_KEY is present in environment (not logged for security)');
}

// Pass the API key explicitly to the SDK so it doesn't rely on implicit behavior
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Basic health route
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Rate limiter for generation endpoint to prevent abuse
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000, // default 1 minute
  max: Number(process.env.RATE_LIMIT_MAX) || 10, // default 10 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/api/generate', limiter, async (req, res) => {
  const { message, context } = req.body || {};

  // Helpful debug logging (non-sensitive): whether message was present and a short preview
  try {
    console.log('POST /api/generate request received', {
      hasMessage: Boolean(message),
      messagePreview: typeof message === 'string' ? message.slice(0, 200) : typeof message,
      contextPreview: typeof context === 'string' ? context.slice(0, 200) : typeof context,
    });
  } catch (e) {
    // ignore logging errors
  }

  if (typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'message is required and must be a non-empty string' });
  }

  try {
    // Gemini expects roles like 'user' and 'model' (not 'system'), so send context as 'model'
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'model',
          parts: [{ text: context || 'You are a helpful assistant.' }],
        },
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ],
    });

    // Log a short preview of the response for debugging
    try {
      console.log('Generation succeeded, preview:', (response.text || '').slice(0, 200));
    } catch (e) {}

    res.json({ text: response.text });
  } catch (err) {
    console.error('Error calling Gemini:', err);
    res.status(500).json({ error: 'generation_failed', details: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`🚀 Server listening on port ${port}`);
});
