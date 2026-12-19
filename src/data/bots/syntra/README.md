<div align="center">

# ✨ Falling Stars (§YNTRA)

**A modular, PostgreSQL-backed Discord bot built with `discord.py` — powering leveling, server boosts, multi-category logging, counting games, birthdays, real-time YouTube alerts, and party games.**

<p>
  <a href="#features">Features</a> •
  <a href="#commands">Commands</a> •
  <a href="#architecture">Architecture</a>
</p>

</div>

---

## Features

| Feature | Scope | Highlights |
| :--- | :---: | :--- |
| **🛠️ Server Setup Hub** | Server | Interactive `/setup` dashboard to inspect status, toggle features, and jump straight into any config panel. |
| **📘 Interactive Help** | Global | Permission-aware `/help` guide with dropdown navigation across every feature. |
| **✨ Leveling** | Server | Message, voice, and reaction XP with configurable curves, cooldowns, effort bonuses, multipliers, role rewards, periodic highlights, and leaderboards. |
| **💎 Server Boosts** | Server | Customizable boost & unboost announcements (embed or plain text with image/GIF banners via `/boost banner`), thank-you DMs, automatic reward roles with `/boost sync`, live `/boost info` & paginated `/boost list`, and `/boost test` simulation (`/boost`, aliases `boosts`, `booster`). |
| **📋 Server Logging** | Server | 6 independent categories (`join_leave`, `messages`, `moderation`, `members`, `server`, `voice`) with custom channel routing, audit-log attribution, invite tracking, ignore filters, and Jump-to-Message links. |
| **🔢 Counting** | Channel | Strict or casual counting channels, math expression support, streak tracking, milestones, and random chance modes. |
| **🎂 Birthdays** | Channel | Timezone-aware daily birthday greetings, customizable templates, alert roles, and optional age display. |
| **📺 YouTube Alerts** | Channel | Real-time WebSub push notifications with automatic RSS polling fallback for uploads and Shorts. |
| **🎲 Truth or Dare** | Channel | Interactive Truth, Dare, Would You Rather, Never Have I Ever, and Paranoia with rating controls and per-server custom prompts. |

> **Tip — Boost Banners & GIFs:** Both static images (`.png`, `.jpg`, `.webp`) and animated **GIFs** (`.gif`) are supported in **Embed** mode. Upload your own file to [catbox.moe](https://catbox.moe) and paste the direct `https://files.catbox.moe/...` link (or right-click a GIF on Tenor/Giphy and copy the direct image address). Expiring Discord CDN links and webpage links are automatically rejected with helpful instructions.

---

## Commands

All commands support both **slash commands** (`/command`) and the **text prefix** (`fs <command>`, case-insensitive).

| Command | Scope | Description |
| :--- | :---: | :--- |
| `/help` | Global | Permission-aware command guide with dropdown feature browser. |
| `/hello` | Global | Greet the bot. |
| `/ping` | Global | Check the bot's latency. |
| `/say` | Global | Make the bot send a message *(Manage Messages; blocks `@everyone` and role pings)*. |
| `/setup` | Server | Open the interactive server setup & feature status hub *(Manage Server)*. |
| `/reset` | Server | Wipe all stored bot data for the server with confirmation *(Administrator)*. |
| `/level` | Server | Message, voice & reaction XP leveling — `rank`, `leaderboard`, `rewards`, `multipliers`, `info`, `config`, `enable`, `disable`, `reset`, `help` *(aliases: `leveling`, `xp`; `boosters` alias kept for `multipliers`)*. |
| `/boost` | Server | Server boost & unboost alerts, thank-you DMs & reward roles — `info`, `list`, `config`, `channel`, `banner`, `enable`, `disable`, `test`, `sync`, `reset`, `help` *(aliases: `boosts`, `booster`; `boosters` alias kept for `list`)*. |
| `/log` | Server | 6-category server logging & audit attribution — `info`, `config`, `channel`, `ignore`, `enable`, `disable`, `test`, `reset`, `help` *(aliases: `logging`, `logs`)*. |
| `/count` | Channel | Counting game setup, streaks, math expressions, chance rules, leaderboards & preferences *(alias: `counting`)*. |
| `/birthday` | Channel | Add/remove birthdays, view upcoming dates, configure timezone, schedule, templates & alert roles *(aliases: `bday`, `bd`)*. |
| `/yt` | Channel | Follow YouTube channels, manage alert roles, Shorts filtering, custom templates & test checks *(alias: `youtube`)*. |
| `/tod` | Channel | Interactive Truth or Dare panel, ratings, cooldowns, custom prompts & stats *(alias: `truthordare`)*. |
| `/truth` | Channel | Get a Truth question. |
| `/dare` | Channel | Get a Dare challenge. |
| `/wyr` | Channel | Get a Would You Rather question. |
| `/nhie` | Channel | Get a Never Have I Ever prompt. |
| `/paranoia` | Channel | Get a Paranoia prompt (or tag a member for Secret Paranoia). |

---

## Architecture

- **Feature-per-folder design:** Every major capability is isolated in its own modular feature package and loaded automatically at startup.
- **Low-memory caching & concurrency:** Per-guild and per-channel async locks with automatic TTL cache eviction keep memory usage low while preventing race conditions.
- **Resilient PostgreSQL storage:** Parameterized database queries with deep-merged schema defaults and optional bi-monthly primary/backup database sync.
- **Deduplicated boost detection:** Combines member update events and Discord system boost messages so initial boosts, repeat boosts, tier-ups, and unboosts are handled cleanly once.
- **Built-in async HTTP server:** Lightweight server handling health checks, YouTube WebSub webhooks, invite redirects, and legal pages with zero extra frameworks.

## Security & Legal

- **Community & Support:** [§tarVerse Discord server](https://discord.gg/g4KfDM25pM) · [L3gEnd on Discord](https://discord.com/users/882310881793437737)
- **Security:** See SECURITY.md for reporting vulnerabilities privately.
- **Legal:** [Terms of Service](#terms) · [Privacy Policy](#privacy)
- **License:** Released under the MIT License.
