# GRANDPRO — AI Voice Studio

Premium AI voice studio and speech production platform.

All 9 stages completed.

## Stages Summary

| Stage | Status | Description |
|-------|--------|-------------|
| 1 | ✅ | Project foundation, dark/light theme, responsive sidebar dashboard |
| 2 | ✅ | Registration, login, bcrypt hashing, JWT + SQLite sessions |
| 3 | ✅ | Voice Library (built-in + custom profiles) |
| 4 | ✅ | Text-to-Speech (real browser Web Speech API) |
| 5 | ✅ | Speech Recognition (real browser SpeechRecognition) |
| 6 | ✅ | Voice Cloning workflow (record/upload + consent; external provider needed for neural clone) |
| 7 | ✅ | Creative Studio (emotion tags + preview) |
| 8 | ✅ | Project management and storage |
| 9 | ✅ | Documentation and deployment readiness |

## Features

- Secure authentication (email/password, httpOnly sessions)
- Voice library with built-in and user-created profiles
- Real TTS via browser SpeechSynthesis
- Real live transcription via browser SpeechRecognition
- Secure cloning workflow with consent confirmation
- Project saving
- Dark/light theme, fully responsive

## Important Notes on AI Providers

- **TTS and STT** use free browser APIs. They produce real audio/transcription. Quality varies by device.
- **Neural voice cloning and high-quality TTS** require an external provider API key (ElevenLabs, OpenAI, etc.). The app is structured so you can add them later without rewriting the UI. No fake generation is performed when a provider is unavailable.

## Run Locally

```bash
npm install
cp .env.example .env.local
# Edit .env.local and set a strong JWT_SECRET
npm run dev
```

Open http://localhost:3000

## Deploy (Recommended: Vercel)

1. Push this repository to GitHub.
2. Import the repo in [Vercel](https://vercel.com).
3. Set the environment variable `JWT_SECRET` to a long random string.
4. Deploy. Every push to the main branch updates the live app.

You can also deploy to Netlify or any Node.js host that supports Next.js.

## Environment Variables

See `.env.example`.

- `JWT_SECRET` — required in production

## Project Structure

- `app/` — Next.js App Router pages and API routes
- `components/` — Sidebar, AuthProvider, ThemeProvider
- `lib/` — Database (SQLite), auth helpers
- `data/` — SQLite database (created at runtime)

---

Built following the GRANDPRO Master Development Instructions.
Real functionality prioritized over visual prototypes.
