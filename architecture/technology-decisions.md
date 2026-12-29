# Technology Decisions
| Decision | Choice | Why | Cost |
|---|---|---|---|
| Runtime | skill's reference runtime, with one small, documented change (`scripts/patch-runtime.mjs`) | Stage-1 safety | free |
| Language | Plain JavaScript modules, no bundler, no UI framework | small bundles, CSP-friendly | free |
| Tests | node:test + Playwright (Chromium) | official templates use node:test | free |
| Hosting | Cloudflare Pages, 5 projects (`*.pages.dev`, HTTPS, `_headers`) | free, separate origins, headers support; GitHub Pages fallback (no custom headers → CORS risk) | free |
| LLM | visitor BYOK; defaults: hosted Otari `alibaba/qwen3.8-flash` (repo default); OpenRouter free models as alternative | host pays nothing; core works keyless | free for us |
| CI | GitHub Actions | free for public repo | free |
| Fonts | self-hosted OFL (e.g. Inter, Source Serif) | no third-party requests | free |
Needs user action later: Cloudflare account + GitHub repo (free).
