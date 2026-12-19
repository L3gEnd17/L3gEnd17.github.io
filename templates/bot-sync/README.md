# Onboarding a Bot to L3gEnd17.github.io

This folder provides the canonical sync templates so every bot exports validated, drift-free data to `src/data/bots/<bot-id>/`.

## Setup Steps

1. Copy `export_site_data.py` into your bot repo at `scripts/export_site_data.py` and populate your bot's real metadata, README sanitizer, and legal HTML fragments.
2. Copy `sync-website.yml` into your bot repo at `.github/workflows/sync-website.yml`.
3. Update `BOT_ID` in both files to match your lowercase folder name under `src/data/bots/<bot-id>/`.
4. Add a repository secret named `WEBSITE_SYNC_TOKEN` with write access to `L3gEnd17/L3gEnd17.github.io`.
5. Run the workflow — it exports the 4 required files (`meta.json`, `README.md`, `terms.html`, `privacy.html`), runs `website-repo/schema/validate_bot_export.py`, and only commits/pushes if validation passes.

## Canonical `meta.json` Contract (Exact Key Order)

Unknown top-level keys are rejected. Omit optional keys you do not use.

### Required Core Keys

| Key | Type / Rule |
| --- | --- |
| `id` | Lowercase string matching the folder name |
| `name` | Non-empty string |
| `tagline` | Non-empty string |
| `prefix` | String (use `""` for slash-only bots) |
| `role` | Non-empty string |
| `version` | Non-empty string or `null` |
| `updatedAt` | ISO-8601 UTC timestamp (e.g. `"2026-12-19T12:00:00Z"`) |
| `links` | Object with required `developer`, `support` (HTTPS), plus optional `invite`, `community`, `website`, `docs`, `status` (in that order) |
| `highlights` | Non-empty array of `{ "title": string, "description": string }` (never plain strings) |
| `commands` | Array of `{ "name": string, "category": string, "scope": "Global" \| "Server" \| "Channel", "description": string }` ending with `.`, `!`, or `?` |

Shared core command categories are `"General"` and `"Admin & Setup"`, plus bot-specific feature names (e.g. `"AI"`, `"Leveling"`).

### Standard Optional Keys (Do Not Duplicate in `extras`)

| Key | Shape |
| --- | --- |
| `reactions` | `[{ "emoji": string, "description": string }]` |
| `badges` | `string[]` |
| `permissions` | `{ "integer": string, "scopes": string[], "intents": string[] }` |
| `stats` | `[{ "label": string, "value": string }]` |
| `integrations` | `[{ "name": string, "description": string }]` |
| `faq` | `[{ "question": string, "answer": string }]` |
| `changelog` | `[{ "version": string, "date": string, "summary": string }]` |
| `extras` | Plain JSON object **only** for truly one-off data that fits none of the fields above |

## Privacy Rule

Never include any `github.com` URL (or private repo names, real names, emails, or locations) anywhere in `meta.json`, `README.md`, `terms.html`, or `privacy.html`.
