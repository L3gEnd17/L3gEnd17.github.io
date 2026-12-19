# Luca

An AI-powered Discord companion built with `discord.py`, multi-provider LLM fallback, multimodal understanding, voice synthesis, and persistent PostgreSQL memory.

---

## Features

- **Resilient Multi-Model Routing & Failover:** Primary model chains across Google Gemini, Gemma & NVIDIA NIM with automatic backup API-key rotation, timeout jump to `gemini-3.5-flash-lite`, and per-model cooldowns so replies never stall silently.
- **Context-Aware Auto-Respond:** Uses Gemini Decisions to weigh conversation history, reply targets, timestamps, and creator notes/plans before chiming in naturally—or stays quiet when asked to stop or while asleep.
- **Multimodal Understanding & Search:** Reads attached or linked images, videos, audio clips, PDFs/CSVs/text files, and runs Google Search grounding when relevant.
- **Voice Replies:** Optional text-to-speech responses via ElevenLabs (`eleven-v3`, `eleven-multilingual-v2`) and Gemini Live TTS (`gemini-3.1-flash-live-preview`).
- **Server & Personal Emojis / Stickers:** Uses usable custom server emojis and stickers as well as Luca's own Discord Application Emojis across both servers and DMs.
- **Rolling Conversation Memory & Handover:** PostgreSQL-backed per-channel memory (capped at 100 messages) with dual-database sync, per-channel locks, and active-instance lease coordination for seamless local/cloud restarts.
- **Built-In Web Endpoints:** Serves Home (`/`), Terms of Service (`/terms`), Privacy Policy (`/privacy`), Support Development (`/support`), `/invite`, and OAuth2 `/callback` pages directly from the lightweight HTTP listener.

---

## Commands

Hybrid commands support both slash commands (`/`) and prefix commands (`la `).

| Command | Scope | Description |
| :--- | :--- | :--- |
| `/help` | All | List available bot commands |
| `/hello` | All | Greet Luca |
| `/ping` | All | Check bot latency |
| `/setup` | Manage Server | Initialize bot features for a server or DM |
| `/reset` | Manage Server | Wipe stored data & memory for the current server or DM |
| `/ai addchannel` | Manage Channels | Enable Luca in the current channel |
| `/ai removechannel` | Manage Channels | Disable Luca and delete channel memory |
| `/ai autorespond` | Manage Channels | Toggle smart auto-respond (`on` / `off`) |
| `/ai filter` | Manage Channels | Toggle content filter (`enable` / `disable`) |
| `/ai asterisks` | Manage Channels | Toggle `*action*` formatting (`on` / `off`) |
| `/ai whisper` | Manage Channels | Inject a one-time instruction for Luca's next reply |

### Message Reactions
React on Luca's messages to interact with her replies:
- `🎲` — Regenerate Luca's reply to the referenced message
- `🔄` — Continue Luca's latest message
- `🗑️` — Delete Luca's message and re-sync memory

---

## Security & Legal

- See the **Terms of Service** tab on this page.
- See the **Privacy Policy** tab on this page.
- Contact **L3gEnd** on Discord for reporting security issues.
- Released under the MIT License.
