# Local development

This project includes a simple server that proxies requests to Google's Gemini API. The server reads the `GEMINI_API_KEY` environment variable (do not commit your key to source control).

Steps to run locally:

1. Install dependencies:

```bash
npm install
```

2. Set your API key in the environment and start the server. On Windows (cmd.exe):

```bash
set GEMINI_API_KEY=your_api_key_here
npm run start
```

Or during development, use nodemon:

```bash
set GEMINI_API_KEY=your_api_key_here
npm run dev
```

3. Open `index.html` in the browser (the frontend will call `/api/generate` on the same host/port). If you're serving `index.html` from a separate static server, make sure to configure the frontend to call the correct backend host.

Notes:
- The client does NOT hold the Gemini API key. The server must be running to serve chatbot responses.
- Keep your `GEMINI_API_KEY` private (don't commit it).

Environment file support

You can create a `.env` file in the project root for local development. A template is provided in `.env.example`.

Example `.env` (do not commit this file):

```
GEMINI_API_KEY=your_api_key_here
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=10
```

Security & deployment notes

- When hosting the frontend on GitHub Pages, set `ALLOWED_ORIGINS` to `https://<your-username>.github.io` (or your custom domain) on the server host.
- Use the server host's environment/secret management (Render, Vercel, Railway, etc.) to set `GEMINI_API_KEY` and other production settings.
- A small health check `GET /health` is available for uptime checks and monitoring.
