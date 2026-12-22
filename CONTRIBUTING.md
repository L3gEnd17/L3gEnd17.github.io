# Contributing to L3gEnd17.github.io

Thanks for your interest in contributing to **L3gEnd17.github.io**!

## Important Note on Bot Data

Do **not** hand-edit synced files under `src/data/bots/<bot-id>/` (`meta.json`, `README.md`, `terms.html`, `privacy.html`). Those folders are synced automatically from each bot's own release workflow and should be updated at the source rather than modified directly in this repository.

## Development Setup

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b fix/your-change
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

Run type-checking, unit tests, and a full production build locally before committing:

```bash
npm run lint
npx tsx --test src/utils/commandFilter.test.ts
npm run build
```

Also verify:

- No secrets, tokens, or `.env` values are committed.
- No personal information (real name, email, location/nationality, or legacy personal handles) or private repository links are introduced.
- Bot-specific community links stay strictly scoped to that bot's own data (`links.community`).
