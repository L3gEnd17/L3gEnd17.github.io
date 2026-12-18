<div align="center">

# ✨ Falling Stars (§YNTRA)

**A modular, PostgreSQL-backed Discord bot built with `discord.py` — powering leveling, server boosts, multi-category logging, counting games, birthdays, real-time YouTube alerts, and party games.**

<p>
  <a href="#features">Features</a> •
  <a href="#commands">Commands</a>
</p>

</div>

---

## Features

| Feature | Scope | Highlights |
| :--- | :---: | :--- |
| **🛠️ Server Setup Hub** | Server | Interactive `/setup` dashboard to inspect status, toggle features, and jump straight into any config panel. |
| **📘 Interactive Help** | Global | Permission-aware `/help` guide with dropdown navigation across every feature. |
| **✨ Leveling** | Server | Message, voice, and reaction XP with configurable curves, cooldowns, effort bonuses, multipliers, role rewards, periodic highlights, and leaderboards. |
| **💎 Server Boosts** | Server | Customizable boost & unboost announcements (embed or plain text with image/GIF banners), thank-you DMs, automatic reward roles with `/boost sync`, live `/boost info` & paginated `/boost boosters`, and `/boost test` simulation. |
| **📋 Server Logging** | Server | 6 independent categories (`join_leave`, `messages`, `moderation`, `members`, `server`, `voice`) with custom channel routing, audit-log attribution, invite tracking, ignore filters, and Jump-to-Message links. |
| **🔢 Counting** | Channel | Strict or casual counting channels, math expression support, streak tracking, milestones, and random chance modes. |
| **🎂 Birthdays** | Channel | Timezone-aware daily birthday greetings, customizable templates, alert roles, and optional age display. |
| **📺 YouTube Alerts** | Channel | Real-time WebSub push notifications with automatic RSS polling fallback for uploads and Shorts. |
| **🎲 Truth or Dare** | Channel | Interactive Truth, Dare, Would You Rather, Never Have I Ever, and Paranoia with rating controls and per-server custom prompts. |

> **Tip — Boost Banners & GIFs:** Both static images (`.png`, `.jpg`, `.webp`) and animated **GIFs** (`.gif`) are supported in **Embed** mode. Upload your own file to [catbox.moe](https://catbox.moe) and paste the direct `https://files.catbox.moe/...` link (or right-click a GIF on Tenor/Giphy and copy the direct image address). Expiring Discord CDN links and webpage links are automatically rejected with helpful instructions.

---

## Commands

All commands support both **slash commands** (`/command`) and the **text prefix** (`fs <command>`, case-insensitive).

| Command Group | Aliases | Key Subcommands |
| :--- | :--- | :--- |
| `/setup` | — | Open the interactive server setup & feature status hub *(Manage Server)*. |
| `/reset` | — | Wipe all stored bot data for the server with confirmation *(Manage Server)*. |
| `/help` | — | Permission-aware command guide with dropdown feature browser. |
| `/level` | `fs level`, `leveling`, `xp` | `rank`, `leaderboard`, `rewards`, `boosters`, `info`, `config`, `enable`, `disable`, `reset`, `help` |
| `/boost` | `fs boost`, `boosts`, `booster` | `info`, `boosters`, `config`, `channel`, `enable`, `disable`, `test`, `sync`, `reset`, `help` |
| `/log` | `fs log`, `logging`, `logs` | `info`, `config`, `channel`, `ignore`, `enable`, `disable`, `reset`, `help` |
| `/count` | `fs count`, `counting` | `config`, channel management, streaks & mode controls. |
| `/birthday` | `fs bday`, `birthday` | Add/remove birthdays, list, and channel schedule config. |
| `/yt` | `fs yt`, `youtube` | Add/remove tracked channels, list, and alert template config. |
| `/tod` | `fs tod`, `truthordare` | `config`, play panel, custom prompts & stats (plus standalone `/truth`, `/dare`, `/wyr`, `/nhie`, `/paranoia`). |
| General | — | `/ping`, `/hello`, `/say` |

---

## Support & Community

- **Community Server:** [Join §tarVerse](https://discord.gg/ytB2JQSY)
- **Developer:** [L3gEnd on Discord](https://discord.com/users/882310881793437737)
- **Support Development:** [Buy Me a Coffee](https://buymeacoffee.com/L3gEnd)
