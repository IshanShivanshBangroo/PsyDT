# Inner Voice Coach Pilot

A bounded, theory-anchored voice/text micro-skill coach for practicing self-compassion strategies that interrupt internalized stigma.

## What this prototype is for

This version is designed as a **study-ready pilot artifact**, not as open-ended counseling chat.

It combines:
- a **Pocket Skills / IntelliCare-style** brief skill-suite structure
- a **fixed six-module path** grounded in Corrigan, Neff, and NECT
- **bounded generation** only in selected modules where language variation helps
- a **participant view** and a separate **research console**
- **voice input/output** as optional interaction support

## Six-module sequence

1. Psychoeducation Bite
2. Mindful Noticing Mini
3. Kind Line Studio
4. Reframe Lab
5. Common Humanity Stories
6. Values Compass

## Backend behavior

The backend tries providers in this order:

1. **Cloudflare Workers AI** if an `AI` binding is available
2. **OpenAI** if `OPENAI_API_KEY` is set
3. deterministic **fallback generation** if no live provider is configured

Generation is bounded to:
- Kind Line Studio
- Reframe Lab
- Common Humanity Stories
- Values Compass

The other modules stay fixed and auditable.

## Local run

```bash
npm install
npm run local
```

Open http://localhost:8788

If you want live generation locally:

```bash
OPENAI_API_KEY=your_key_here npm run local
```

## Cloudflare Pages deployment

This repository includes:
- static files in `public/`
- Pages Functions in `functions/api/`

Recommended Cloudflare setup:
- Framework preset: **None**
- Build command: leave blank
- Build output directory: `public`
- Optional Workers AI binding name: `AI`
- Optional secret: `OPENAI_API_KEY`

If `AI` is configured, the app can run with server-side generation on Cloudflare without exposing a browser API key.

## Routes

- `/` participant view
- `/research.html` research console
- `/api/config` client config
- `/api/health` backend mode
- `/api/coach` bounded generation endpoint

## Boundaries

This is a bounded reflective micro-skill coach.
It is **not** intended as diagnosis, therapy, or crisis care.
Raw audio is not stored by default.

## What gets logged locally

- session start and end
- module entry
- micro-quiz responses
- selected options and saved edits
- voice usage start/results
- brief wrap ratings
- exported JSON and CSV from the browser
