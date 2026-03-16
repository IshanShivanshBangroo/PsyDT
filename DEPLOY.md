# Deployment notes

## Local demo

```bash
npm install
npm run local
```

Open `http://localhost:8788`.

## Cloudflare Pages

1. Push the repository to GitHub.
2. In Cloudflare, create a **Pages** project from that GitHub repository.
3. Use these settings:
   - Framework preset: `None`
   - Build command: leave blank
   - Build output directory: `public`
4. In **Settings → Bindings**, add a Workers AI binding named `AI` if you want Cloudflare-hosted generation.
5. Optionally add `OPENAI_API_KEY` as a secret if you prefer OpenAI generation.
6. Redeploy.

## Runtime priority

The app will use providers in this order:
1. Workers AI binding (`AI`)
2. OpenAI secret (`OPENAI_API_KEY`)
3. deterministic fallback mode

## Local Wrangler development

```bash
npm run dev
```

If you want Workers AI available in local Wrangler dev, make sure the local environment is set up for the `AI` binding.
