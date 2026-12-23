# Luca

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/discord.py-2.7.1-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="discord.py 2.7.1" />
  <img src="https://img.shields.io/badge/PostgreSQL-psycopg%203-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL psycopg 3" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

An AI-powered Discord companion built with `discord.py`, multi-provider LLM fallback, multimodal understanding, voice synthesis, and persistent PostgreSQL memory.

---

## Features

- **Resilient Multi-Model Routing & Failover:** Primary model chains across Google Gemini, Gemma & NVIDIA NIM with automatic backup API-key rotation, timeout jump to `gemini-3.5-flash-lite`, and per-model cooldowns so replies never stall silently.
- **Context-Aware Auto-Respond:** Uses Gemini Decisions to weigh conversation history, reply targets, timestamps, and creator notes/plans before chiming in naturally—or stays quiet when asked to stop or while asleep.
- **Multimodal Understanding & Search:** Reads attached or linked images, videos, audio clips, PDFs/CSVs/text files, and runs Google Search grounding when relevant.
- **Voice Replies:** Optional text-to-speech responses via ElevenLabs (`eleven-v3`, `eleven-multilingual-v2`) and Gemini TTS / Live (`gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`, `gemini-4-live`).
- **Server & Personal Emojis / Stickers:** Uses usable custom server emojis and stickers as well as Luca's own Discord Application Emojis across both servers and DMs.
- **Rolling Conversation Memory & Handover:** PostgreSQL-backed per-channel memory (capped at 100 messages) with dual-database sync, per-channel locks, and active-instance lease coordination for seamless local/cloud restarts.

---

## Commands

Hybrid commands support both slash commands (`/`) and prefix commands (`la `).

| Command | Scope | Description |
| :--- | :--- | :--- |
| `/help` | Global | List available bot commands. |
| `/hello` | Global | Greet Luca. |
| `/ping` | Global | Check bot latency. |
| `/setup` | Server | Initialize bot features for a server or DM. |
| `/reset` | Server | Wipe stored data & memory for the current server or DM. |
| `/ai help` | Channel | List available AI commands. |
| `/ai addchannel` | Channel | Enable Luca in the current channel. |
| `/ai removechannel` | Channel | Disable Luca and delete channel memory. |
| `/ai autorespond` | Channel | Toggle smart auto-respond (`on` / `off`). |
| `/ai triggers` | Channel | Toggle direct trigger replies for pings, replies, and name mentions (`on` / `off`). |
| `/ai filter` | Channel | Toggle content filter (`enable` / `disable`). |
| `/ai asterisks` | Channel | Toggle `*action*` formatting (`on` / `off`). |
| `/ai whisper` | Channel | Inject a one-time instruction for Luca's next reply. |

### Message Reactions
React on Luca's messages to interact with her replies:
- `🎲` — Regenerate Luca's reply to the referenced message
- `🔄` — Continue Luca's latest message
- `🗑️` — Delete Luca's message and re-sync memory

---

## Security & Legal

- See [TERMS.md](TERMS.md) for the Terms of Service.
- See [PRIVACY.md](PRIVACY.md) for the Privacy Policy.
- See [SECURITY.md](SECURITY.md) for reporting security issues.
- Released under the [MIT License](LICENSE).
