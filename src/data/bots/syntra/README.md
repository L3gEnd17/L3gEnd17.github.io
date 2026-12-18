# §YNTRA (Falling Stars)

**Built for §tarVerse ✨** by **L3gEnd** — an all-in-one modular community and utility Discord bot featuring deep XP leveling, 6-category server logging, math-aware counting streaks, timezone birthdays, instant YouTube upload alerts, Truth or Dare party games, and server boost perks.

## Modules

- **Leveling & XP (`/level` · `fs level`):** Message, voice (with anti-AFK mute/deaf checks), and reaction XP with effort bonuses, Linear/Quadratic/Flat curves, role rewards, multipliers, and automated Top-10 Highlights recaps.
- **6-Category Server Logging (`/log` · `fs log`):** Independent routing for `join_leave`, `moderation`, `messages`, `members`, `server`, and `voice` events with audit-log attribution and ignore filters—without archiving message text in the database.
- **Counting Games (`/count` · `fs count`):** Per-player matching styles, AST math expressions (`2+2`, `2³`), milestone chance saves, failure roles, and streak protection timeouts.
- **Timezone Birthdays (`/birthday` · `fs bday`):** IANA timezone and UTC offset support, customizable greeting templates, leap-year handling, and upcoming birthday queues.
- **Instant YouTube Alerts (`/yt` · `fs yt`):** Real-time WebSub push notifications paired with RSS polling backup, global or per-creator Shorts controls, and custom ping templates.
- **Truth or Dare & Secret Paranoia (`/tod` · `/truth` · `/paranoia`):** Interactive party games with PG/PG-13/R rating caps, anti-repeat decks, custom prompts, and Secret Paranoia with private ephemeral peeks and 50/50 Heads/Tails reveal flips.
- **Server Boosts & Perks (`/boost` · `fs boost`):** Custom boost/unboost embeds, booster thank-you DMs, tier progress tracking, and reward role synchronization.

## Command Interface

§YNTRA provides an interactive Server Setup Hub via `/setup`, a permission-aware command guide via `/help`, and hybrid support for both slash (`/`) commands and case-insensitive `fs ` prefix commands.

## Data & Cleanup Controls

- Server administrators can wipe all stored server data at any time via `/reset` or reset individual feature modules.
- Removing §YNTRA from a Discord server automatically deletes all stored data and configurations for that server.
- Home community: [§tarVerse ✨](https://discord.gg/ytB2JQSY)
