# BizInsight AI

A highly resilient, secure, and production-ready AI Chatbot.

## 🌟 Key Features
- **Smart Fallback Architecture:** Automatically switches from Groq ➔ Gemini ➔ OpenRouter if rate limits occur.
- **Enterprise Security:** API keys are secured in a Node.js backend. The frontend is completely decoupled.
- **Performance Optimized:** Uses SSE Streaming for instantaneous text delivery. Features request locking, text debouncing, and token optimization (only sends the last 5 messages).

## 🚀 Local Development Setup

### 1. Prerequisites
- Node.js `v18` or higher installed.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your API keys:
   ```env
   GROQ_API_KEY=your_key
   GEMINI_API_KEY=your_key
   OPENROUTER_API_KEY=your_key
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *The server will run on http://localhost:3000.*

### 3. Frontend Setup
1. Open the `frontend` directory in VS Code.
2. Start a local server (You can use the "Live Server" extension, or run `npx serve .`).
3. Open the running address in your browser (e.g. http://127.0.0.1:5500).

## 🌍 Deployment Guide

### Deploying the Backend (Render / Railway / Vercel)
1. Push your full repository to GitHub.
2. Go to [Render](https://render.com/) or [Railway](https://railway.app/) and create a "New Web Service".
3. **Important:** Set your **Root Directory** to `backend`.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add your Environment Variables (`GROQ_API_KEY`, etc.) in the platform settings.
7. Deploy. Note the live URL provided.

### Deploying the Frontend (Netlify / Vercel)
1. Open `frontend/app.js` and change `http://localhost:3000/api/chat` to your newly deployed Backend URL.
2. Go to [Netlify](https://netlify.com/) or [Vercel](https://vercel.com/) and create a "New Site".
3. Set the **Root Directory** to `frontend`.
4. Deploy! Your full-stack chatbot is now live securely.
