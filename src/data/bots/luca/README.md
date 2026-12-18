# Luca

**Personal Flagship AI Project** by **L3gEnd** — an expressive, context-aware Discord AI companion built with multi-provider routing, multimodal comprehension, optional voice replies, and rolling PostgreSQL memory.

## Key Features

- **Resilient Multi-Model Routing:** Primary model chains across Google Gemini (Gemini 4 Hydrogen, Gemini 3.x / 2.5 Flash & Lite, Gemma 4) and Mistral (Large 3, Medium 3.5, Small 4, Ministral 3, Codestral) with automatic backup key rotation, per-tier time budgets, and early fallback.
- **Context-Aware Auto-Respond:** Uses Gemini Decisions to weigh channel history, reply targets, message timestamps, and quiet/sleep states before chiming in naturally—plus direct triggers via `@Luca`, reply, or saying "luca".
- **Multimodal & Google Search:** Processes attached or linked images, audio clips, video (including YouTube links), and PDF, CSV, or text files alongside real-time Google Search grounding when needed.
- **Voice, Emojis & Persistent Memory:** Delivers optional voice replies via ElevenLabs (v3 / Multilingual v2) and Gemini Live TTS, uses usable server emojis, stickers, and custom Application Emojis, and retains a rolling 100-message PostgreSQL memory per enabled channel.

## Message Reaction Controls

- **🎲 Regenerate Reply:** Re-rolls Luca's answer to the referenced message using current context.
- **🔄 Continue Thought:** Extends Luca's latest message seamlessly when longer explanations need room to continue.
- **🗑️ Delete & Re-Sync:** Deletes Luca's reply and synchronizes PostgreSQL channel memory so deleted turns are forgotten.

## Commands

Luca supports both Discord slash (`/`) commands and case-insensitive `la ` prefix commands:

- **General:** `/help`, `/hello`, `/ping`
- **Server & DM Admin:** `/setup`, `/reset`
- **AI Channels:** `/ai addchannel`, `/ai removechannel`, `/ai autorespond <on|off>`, `/ai filter <enable|disable>`, `/ai asterisks <on|off>`, `/ai whisper <instruction>`, `/ai help`

## Privacy & Data Controls

- Luca only stores data in Direct Messages or server channels where she has been explicitly enabled.
- Stored history is capped at the 100 most recent messages per enabled channel.
- Use `/ai removechannel` to wipe a single channel, `/reset` to wipe an entire server or DM, or remove Luca from the server to trigger automatic cleanup.
