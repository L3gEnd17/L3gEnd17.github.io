# L3gEnd17.github.io

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0B101A" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 7" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

A sleek, static developer portfolio and bot documentation hub for **L3gEnd** — showcasing Discord bots dynamically loaded from a single unified data contract.

---

## Features

- **Dynamic Bot Discovery:** Automatically loads every bot directory under `src/data/bots/*` at build time via Vite `import.meta.glob`, so newly synced bots or updates appear without hardcoding UI entries.
- **Unified Bot Showcase:** Renders consistent bot cards featuring role, tagline, optional `version`, formatted `updatedAt`, structured highlights, optional reaction controls, and bot-scoped community/invite links.
- **Searchable Commands Table:** Semantic, accessible table with bot switcher tabs, category filters with live counts, full-text search across command names/prefixes/scopes/descriptions, and one-click copy.
- **Safe Legal & README Viewer:** Modal viewer with hash-synced routes (`#<bot-id>-terms`, `#<bot-id>-privacy`, `#<bot-id>-readme`) powered by a strict allowlist HTML and Markdown renderer supporting GFM tables.
- **Static Hosting Ready:** Built with root hosting (`base: '/'`) and GitHub Pages deployment for `L3gEnd17/L3gEnd17.github.io` via GitHub Actions.

---

## Bot Data Sync Contract

Each bot lives in its own folder under `src/data/bots/<bot-id>/`:

```text
src/data/bots/<bot-id>/
├── meta.json        # { id, name, tagline, prefix, role, version?, updatedAt, links: { developer, support, invite?, community? }, highlights: [{ title, description }], commands: [{ name, category, scope, description }], reactions?: [{ emoji, description }] }
├── README.md        # Sanitized public README markdown
├── terms.html       # Sanitized HTML fragment (no html/head/body/style/nav/script/on*)
└── privacy.html     # Sanitized HTML fragment (no html/head/body/style/nav/script/on*)
```

---

## Project Structure

```text
.github/
  ISSUE_TEMPLATE/
    bug_report.yml
    feature_request.yml
  workflows/
    ci.yml
    deploy.yml
  PULL_REQUEST_TEMPLATE.md
src/
  components/
    BotShowcase.tsx
    CommandExplorer.tsx
    Footer.tsx
    Hero.tsx
    LegalModal.tsx
    Navbar.tsx
    SafeHtml.tsx
    SupportSection.tsx
  data/
    bots/
      luca/
      syntra/
    bots.ts
    botTypes.ts
  utils/
    botParser.ts
    commandFilter.ts
    commandFilter.test.ts
    sanitizeHtml.ts
  App.tsx
  index.css
  main.tsx
index.html
vite.config.ts
```

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Run type-checking, unit tests, and the production build:
   ```bash
   npm run lint
   npx tsx --test src/utils/commandFilter.test.ts
   npm run build
   ```

---

## Security & Legal

- See [`SECURITY.md`](SECURITY.md) for private vulnerability reporting and privacy guidelines.
- Released under the [`MIT License`](LICENSE).
- Contact **L3gEnd** directly on [Discord](https://discord.com/users/882310881793437737).
