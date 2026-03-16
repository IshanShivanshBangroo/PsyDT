# Testing notes

## Local checks run

- `node --check` on:
  - `public/app.js`
  - `public/research.js`
  - `lib/coach.js`
  - `functions/api/coach.js`
  - `functions/api/config.js`
  - `functions/api/health.js`
  - `server.mjs`
- local server smoke tests:
  - `GET /api/health`
  - `GET /api/config`
  - `POST /api/coach` in fallback mode
- module-level JS tests for:
  - config generation
  - fallback generation
  - safety branch
  - Workers AI response parsing
  - identity-drift filtering

## Suggested browser smoke tests after deploy

1. Open `/`.
2. Start the guided daily path.
3. Complete the first two fixed modules.
4. Generate outputs in Kind Line Studio and Reframe Lab.
5. Save one journal item.
6. Export JSON.
7. Open `/research.html` and confirm the local session appears.

## Suggested provider checks

- With Workers AI binding configured, `/api/health` should report `workers-ai`.
- With only `OPENAI_API_KEY` configured, `/api/health` should report `openai`.
- With neither configured, `/api/health` should report `fallback`.
