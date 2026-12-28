<div align="center">

# ✨ Falling Stars (§YNTRA)

**A modular, PostgreSQL-backed Discord bot built with `discord.py` — powering leveling, server boosts, welcome & goodbye systems, moderation, AutoMod filtering, Anti-Raid defense, Anti-Nuke protection, multi-category logging, counting games, birthdays, real-time YouTube alerts, and party games.**

<p>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/discord.py-2.7.1-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="discord.py 2.7.1" />
  <img src="https://img.shields.io/badge/PostgreSQL-psycopg%203-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" />
</p>

<p>
  <a href="#features">Features</a> •
  <a href="#commands">Commands</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#environment-variables">Config</a> •
  <a href="#contributing">Contributing</a>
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
| **👋 Welcome System** | Server | Customizable welcome & goodbye messages (embed or plain text, author/thumbnail modes, banners/GIFs, wave reaction), multi-role pings above the embed, `{rules}` support, welcome DMs, join auto-roles, and silenced-ping `/welcome test` (`/welcome`, aliases `welcomes`, `greeter`, `greet`). |
| **🛡️ Moderation** | Server | Ban/tempban (mention or ID), unban, softban, kick, warn with auto-escalations, timeout/role mute & unmute, channel lock/unlock (restores exact overwrites), slowmode, filtered purge, paginated case history, DM templates & `/mod config` dashboard (`/mod`, aliases `moderation`, `mods`). |
| **🤖 AutoMod** | Server | Automatic message/edit/embed/forward filtering with banned words & allowlist exceptions, invites, scam-link preset, masked links, same/cross-channel spam & duplicates, mentions, formatting filters, dangerous attachments, new-member link/file gating, channel modes with thread inheritance, presets & `/automod test` (`/automod`, aliases `am`, `filter`). |
| **🚨 Anti-Raid** | Server | Coordinated join-wave defense with sliding-window & rolling-baseline velocity scoring, shared-invite burst detection, account-age/default-avatar/profile-rule/Levenshtein username clustering heuristics, native Discord Incident Actions (pause invites/DMs), channel lockdown & slowmode snapshots, optional button/challenge verification gate, welcome coordination, wave cluster summary & dry-run bulk purge (`/antiraid`, aliases `ar`, `raid`). |
| **🔐 Anti-Nuke** | Server | Staff/admin/bot sabotage protection across 15 vectors (mass bans/kicks, channel/role/webhook/emoji/sticker tampering, rogue bot joins, dangerous perm grants, guild updates & self-defense) with coalesced audit-log attribution, strict Owner / Extra Owner / scoped expiring whitelist governance, safe auto-reverts, rolling structural snapshots & Quarantine role manager (`/antinuke`, aliases `an`, `nuke`). |
| **📋 Server Logging** | Server | 6 independent categories (`join_leave`, `messages`, `moderation`, `members`, `server`, `voice`) with custom channel routing, audit-log attribution, invite tracking, ignore filters, Jump-to-Message links, and **Custom Log Rules** (`/log custom`) with plain-text or embed presets. |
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
| `/welcome` | Server | Welcome & goodbye messages, ping roles, DMs & auto-roles — `info`, `config`, `channel`, `banner`, `ping`, `enable`, `disable`, `test`, `reset`, `help` *(aliases: `welcomes`, `greeter`, `greet`)*. |
| `/mod` | Server | Moderation suite — `ban`, `unban`, `softban`, `kick`, `warn`, `warnings`, `unwarn`, `clearwarns`, `mute`, `unmute`, `lock`, `unlock`, `slowmode`, `purge`, `cases`, `case`, `reason`, `config`, `info`, `enable`, `disable`, `reset`, `help` *(aliases: `moderation`, `mods`)*. |
| `/automod` | Server | Automatic message filtering — `config`, `info`, `enable`, `disable`, `preset`, `test`, `rule`, `words`, `links`, `channel`, `ignore`, `reset`, `help` *(aliases: `am`, `filter`)*. |
| `/antiraid` | Server | Anti-Raid join-wave defense — `config`, `info`, `enable`, `disable`, `preset`, `lockdown`, `unlock`, `verify` (`status`, `setup`, `panel`, `disable`), `wave`, `purge`, `quarantine`, `unquarantine`, `filter` (`list`, `add`, `remove`, `clear`), `reset`, `help` *(aliases: `ar`, `raid`)*. |
| `/antinuke` | Server | Anti-Nuke sabotage protection — `info`, `config`, `enable`, `disable`, `reset`, `owner` (`list`, `add`, `remove`), `whitelist` (`list`, `add`, `remove`, `clear`), `rule` (`list`, `toggle`, `tune`, `action`, `revert`), `snapshot`, `restore`, `quarantine`, `unquarantine`, `help` *(aliases: `an`, `nuke`)*. |
| `/log` | Server | 6-category server logging & audit attribution — `info`, `config`, `channel`, `ignore`, `enable`, `disable`, `test`, `reset`, `help` *(aliases: `logging`, `logs`)*. |
| `/count` | Channel | Counting game setup, streaks, math expressions, chance rules, leaderboards & preferences *(alias: `counting`)*. |
| `/birthday` | Channel | Add/remove birthdays, view upcoming dates, configure timezone, schedule, templates & alert roles *(aliases: `bday`, `bd`)*. |
| `/yt` | Channel | Follow YouTube channels, manage alert roles, Shorts filtering, custom templates & test checks *(alias: `youtube`)*. |
| `/tod` | Channel | Truth or Dare (`truth`, `dare`, `wyr`, `nhie`, `paranoia`, `random`, `start`), ratings, cooldowns, custom prompts & stats *(alias: `truthordare`)*. |

---

## Security & Legal

- **Community & Support:** [§tarVerse Discord server](https://discord.gg/g4KfDM25pM) · [L3gEnd on Discord](https://discord.com/users/882310881793437737)
- **Security:** See [SECURITY.md](SECURITY.md) for reporting vulnerabilities privately.
- **Legal:** [Terms of Service](TERMS.md) · [Privacy Policy](PRIVACY.md)
- **License:** Released under the [MIT License](LICENSE).
