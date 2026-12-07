# NanoWaste to Solar

A responsive scientific material-discovery application built with React, TypeScript, Vite, Recharts, Framer Motion and Lucide.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## AI API

The secure Express integration is in `server.js`.

```bash
cp .env.example .env
# Set GEMINI_API_KEY
npm run server
```

The API uses Google's current `@google/genai` SDK and defaults to `gemini-4-neon`; set `GEMINI_MODEL` if you want another supported model. The endpoint is `POST /api/ai/analyze`. It validates required inputs and requires a server-side Gemini key. Gemini responses must be treated as hypotheses until evidence is verified.

For Vercel, add `GEMINI_API_KEY` as a **Secret** environment variable for Production (and Preview/Development if desired), then redeploy. Never use a `VITE_` prefix for the key.

The existing Vercel secret `Arshuu_Key` is also tried as a compatibility fallback if `GEMINI_API_KEY` is rejected. Prefer `GEMINI_API_KEY` for future configuration; the server never returns either secret to the browser.

## Firebase

Set the optional `VITE_FIREBASE_*` variables for Firebase Authentication, Firestore and Storage. No Firebase credentials are currently configured, so the interface uses clearly labeled local educational sample data.

## Production build

```bash
npm run build
npm run preview
```

When deploying, serve the frontend and Express API on a supported host, keep credentials only in server environment variables, and configure Firestore security rules to restrict user-owned records.

## Deployment

- Production: https://nanowaste-to-solar.vercel.app
- GitHub: https://github.com/mukeshrmk1908-afk/Arshuuu
- Vercel is connected to the GitHub repository and deploys the `main` branch automatically.
