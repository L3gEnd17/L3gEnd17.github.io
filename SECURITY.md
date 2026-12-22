# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability, sanitization bypass, or privacy issue in **L3gEnd17.github.io**, please **do not open a public issue**.

Instead, report it privately through one of the following channels:

- **GitHub Security Advisories:** Use the **Security → Advisories → Report a vulnerability** button in this repository.
- **Direct Contact:** Reach out to **L3gEnd** directly on [Discord](https://discord.com/users/882310881793437737).

Please include:

1. A clear description of the issue and potential impact.
2. Steps to reproduce or the affected files/components.

## Credentials & Privacy Boundaries

- Never commit `.env` files, API keys, tokens, webhooks, or credentials to the repository.
- Never expose real names, email addresses, locations/nationalities, legacy personal handles, private repository names, or GitHub source links anywhere on the live site or inside synced bot data under `src/data/bots/<bot-id>/`.
- All rendered HTML fragments (`terms.html`, `privacy.html`) and Markdown files (`README.md`) must flow through the allowlist renderer in `src/utils/sanitizeHtml.ts` and `src/components/SafeHtml.tsx` — do not introduce raw HTML injection sinks (`innerHTML`, `dangerouslySetInnerHTML`).
