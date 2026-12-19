#!/usr/bin/env python3
"""Starter bot export generator matching schema/bot-meta.schema.json.

Copy into your bot repository at scripts/export_site_data.py and replace the
example metadata, README sanitizer, and legal HTML paths with real sources.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re
from typing import Any

BOT_ID = "my-bot" # Must match folder name under src/data/bots/<bot-id>/ (lowercase)
DEVELOPER_URL = "https://discord.com/users/882310881793437737"
SUPPORT_URL = "https://buymeacoffee.com/L3gEnd"

GITHUB_URL_RE = re.compile(r"https?://(?:www\.)?github\.com/[^\s)\"'>]+", re.IGNORECASE)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def ensure_sentence(text: str) -> str:
    cleaned = text.strip()
    if cleaned and cleaned[-1] not in ".!?":
        return f"{cleaned}."
    return cleaned


def sanitize_public_text(text: str) -> str:
    """Strip any github.com links before exporting public files."""
    return GITHUB_URL_RE.sub("", text)


def build_meta() -> dict[str, Any]:
    """Build meta.json preserving the exact canonical key order."""
    meta: dict[str, Any] = {
        # --- Required core keys (exact order) ---
        "id": BOT_ID,
        "name": "My Bot",
        "tagline": "Short summary of what your Discord bot does.",
        "prefix": "mb ", # Use "" for slash-only bots
        "role": "Community Utility Bot",
        "version": "1.0.0", # Or None if unversioned
        "updatedAt": utc_now_iso(),
        "links": {
            "developer": DEVELOPER_URL,
            "support": SUPPORT_URL,
            # Optional links (keep in exact order, omit if unused):
            # "invite": "https://discord.com/oauth2/authorize?...",
            # "community": "https://discord.gg/...",
            # "website": "https://example.com",
            # "docs": "https://docs.example.com",
            # "status": "https://status.example.com",
        },
        "highlights": [
            {
                "title": "Feature One",
                "description": "Concise description of a flagship feature.",
            },
        ],
        "commands": [
            {
                "name": "/help",
                "category": "General", # Shared core categories: "General", "Admin & Setup"
                "scope": "Global", # Strictly: "Global" | "Server" | "Channel"
                "description": ensure_sentence("List available bot commands"),
            },
            {
                "name": "/setup",
                "category": "Admin & Setup",
                "scope": "Server",
                "description": ensure_sentence("Initialize bot settings for this server"),
            },
        ],
        # --- Standard optional keys (omit if unused; keep exact order) ---
        # "reactions": [
        #     {"emoji": "🔄", "description": "Regenerate reply"},
        # ],
        # "badges": ["Slash Commands"],
        # "permissions": {
        #     "integer": "274878221376",
        #     "scopes": ["bot", "applications.commands"],
        #     "intents": ["guilds", "guild_messages"],
        # },
        # "stats": [
        #     {"label": "Modules", "value": "6"},
        # ],
        # "integrations": [
        #     {"name": "PostgreSQL", "description": "Persistent per-server storage."},
        # ],
        # "faq": [
        #     {"question": "How do I reset data?", "answer": "Run /reset in your server."},
        # ],
        # "changelog": [
        #     {"version": "1.0.0", "date": "2026-12-19", "summary": "Initial public release."},
        # ],
        # "extras": {},
    }
    return meta


def export_site_data(out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)

    meta = build_meta()
    (out_dir / "meta.json").write_text(
        json.dumps(meta, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    readme_src = Path("README.md")
    readme_text = (
        sanitize_public_text(readme_src.read_text(encoding="utf-8"))
        if readme_src.is_file()
        else f"# {meta['name']}\n\n{meta['tagline']}\n"
    )
    (out_dir / "README.md").write_text(readme_text.strip() + "\n", encoding="utf-8")

    terms_src = Path("legal/terms.html")
    terms_html = (
        sanitize_public_text(terms_src.read_text(encoding="utf-8"))
        if terms_src.is_file()
        else f"<p>Terms of Service for {meta['name']}.</p>\n"
    )
    (out_dir / "terms.html").write_text(terms_html.strip() + "\n", encoding="utf-8")

    privacy_src = Path("legal/privacy.html")
    privacy_html = (
        sanitize_public_text(privacy_src.read_text(encoding="utf-8"))
        if privacy_src.is_file()
        else f"<p>Privacy Policy for {meta['name']}.</p>\n"
    )
    (out_dir / "privacy.html").write_text(privacy_html.strip() + "\n", encoding="utf-8")

    print(f"Exported {meta['id']} to {out_dir}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Export public bot data for L3gEnd17.github.io.")
    parser.add_argument(
        "--out",
        required=True,
        type=Path,
        help="Target directory (e.g. website-repo/src/data/bots/my-bot).",
    )
    args = parser.parse_args()
    export_site_data(args.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
