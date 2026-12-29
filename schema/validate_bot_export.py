#!/usr/bin/env python3
"""Validate exported Discord bot website bundles against the canonical contract.

Usage:
    python validate_bot_export.py <export_dir> [--schema <path>]

Pure Python 3.12 stdlib (also compatible with Python 3.11+).
"""

from __future__ import annotations

import argparse
from datetime import date, datetime
import html as html_lib
import json
import math
from pathlib import Path
import re
import sys
from typing import Any
from urllib.parse import urlparse

REQUIRED_FILES = ("meta.json", "README.md", "terms.html", "privacy.html")
OPTIONAL_ICON_FILES = ("icon.png", "icon.webp", "icon.jpg")
MAX_ICON_BYTES = 2 * 1024 * 1024

DEFAULT_TOP_LEVEL_ORDER = (
    "id",
    "name",
    "tagline",
    "prefix",
    "role",
    "version",
    "updatedAt",
    "links",
    "highlights",
    "commands",
    "reactions",
    "badges",
    "permissions",
    "stats",
    "integrations",
    "faq",
    "changelog",
    "extras",
)

DEFAULT_REQUIRED_TOP_LEVEL = (
    "id",
    "name",
    "tagline",
    "prefix",
    "role",
    "version",
    "updatedAt",
    "links",
    "highlights",
    "commands",
)

DEFAULT_LINK_ORDER = (
    "developer",
    "support",
    "invite",
    "community",
    "website",
    "docs",
    "status",
)

DEFAULT_REQUIRED_LINKS = ("developer", "support")

DEFAULT_OBJECT_ORDERS: dict[str, tuple[str, ...]] = {
    "highlights": ("title", "description"),
    "commands": ("name", "category", "scope", "description"),
    "reactions": ("emoji", "description"),
    "permissions": ("integer", "scopes", "intents"),
    "stats": ("label", "value"),
    "integrations": ("name", "description"),
    "faq": ("question", "answer"),
    "changelog": ("version", "date", "summary"),
}

DEFAULT_VALID_SCOPES = ("Global", "Server", "Channel")

ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
VERSION_RE = re.compile(r"^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
DATETIME_RE = re.compile(
    r"^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$"
)
DIGITS_RE = re.compile(r"^\d+$")
TRAILING_PUNCT_RE = re.compile(r"[.!?]$")
# Matches github.com / *.github.com / githubusercontent.com without matching github.io
GITHUB_COM_RE = re.compile(
    r"(?:^|[^a-zA-Z0-9-])(?:[a-zA-Z0-9-]+\.)*(?:github\.com|githubusercontent\.com)(?=$|[^a-zA-Z0-9-])",
    re.IGNORECASE,
)
DANGEROUS_HTML_TAG_RE = re.compile(
    r"<\s*(?:script|iframe|object|embed|applet)\b", re.IGNORECASE
)
INLINE_HANDLER_RE = re.compile(
    r"<[^>]*\s+on[a-z]+\s*=", re.IGNORECASE
)
DANGEROUS_URI_RE = re.compile(
    r"(?:href|src)\s*=\s*['\"]?\s*(?:javascript|vbscript|data\s*:\s*text/html)\s*:",
    re.IGNORECASE,
)
HTML_TAG_RE = re.compile(r"<[^>]+>")
HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)


def _locate_schema(explicit_path: Path | None) -> Path | None:
    if explicit_path is not None:
        return explicit_path
    script_dir = Path(__file__).resolve().parent
    candidates = (
        script_dir / "bot-meta.schema.json",
        script_dir.parent / "schema" / "bot-meta.schema.json",
    )
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None


def load_contract(explicit_schema: Path | None = None) -> dict[str, Any]:
    """Load canonical key ordering and enums from bot-meta.schema.json when available."""
    contract: dict[str, Any] = {
        "top_level_order": DEFAULT_TOP_LEVEL_ORDER,
        "required_top_level": DEFAULT_REQUIRED_TOP_LEVEL,
        "link_order": DEFAULT_LINK_ORDER,
        "required_links": DEFAULT_REQUIRED_LINKS,
        "object_orders": dict(DEFAULT_OBJECT_ORDERS),
        "valid_scopes": DEFAULT_VALID_SCOPES,
    }
    schema_path = _locate_schema(explicit_schema)
    if schema_path is None:
        return contract
    raw = json.loads(schema_path.read_text(encoding="utf-8"))
    if isinstance(raw.get("x-canonical-order"), list):
        contract["top_level_order"] = tuple(raw["x-canonical-order"])
    if isinstance(raw.get("required"), list):
        contract["required_top_level"] = tuple(raw["required"])
    props = raw.get("properties", {})
    links = props.get("links", {})
    if isinstance(links.get("x-canonical-order"), list):
        contract["link_order"] = tuple(links["x-canonical-order"])
    if isinstance(links.get("required"), list):
        contract["required_links"] = tuple(links["required"])
    for key in tuple(DEFAULT_OBJECT_ORDERS.keys()):
        node = props.get(key, {})
        target = node.get("items", node) if node.get("type") == "array" else node
        if isinstance(target.get("x-canonical-order"), list):
            contract["object_orders"][key] = tuple(target["x-canonical-order"])
    scope_enum = (
        props.get("commands", {})
        .get("items", {})
        .get("properties", {})
        .get("scope", {})
        .get("enum")
    )
    if isinstance(scope_enum, list) and scope_enum:
        contract["valid_scopes"] = tuple(scope_enum)
    return contract


def _no_duplicate_keys_hook(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    obj: dict[str, Any] = {}
    for key, value in pairs:
        if key in obj:
            raise ValueError(f"Duplicate JSON key: {key!r}")
        obj[key] = value
    return obj


def _is_nonempty_str(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _is_valid_iso_date(value: str) -> bool:
    if not DATE_RE.match(value):
        return False
    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def _is_valid_updated_at(value: str) -> bool:
    if not DATETIME_RE.match(value):
        return False
    normalized = value[:-1] + "+00:00" if value.endswith("Z") else value
    try:
        if "T" in normalized:
            datetime.fromisoformat(normalized)
        else:
            date.fromisoformat(normalized)
        return True
    except ValueError:
        return False


def _is_valid_http_url(value: str) -> bool:
    if not value or value != value.strip() or any(ch.isspace() for ch in value):
        return False
    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def _check_canonical_order(
    obj: dict[str, Any],
    order: tuple[str, ...],
    path: str,
    errors: list[str],
) -> None:
    expected = [key for key in order if key in obj]
    actual = [key for key in obj.keys() if key in order]
    if actual != expected:
        errors.append(
            f"{path}: keys are out of canonical order. "
            f"Expected {expected}, got {actual}."
        )


def _check_exact_object(
    obj: Any,
    order: tuple[str, ...],
    path: str,
    errors: list[str],
) -> dict[str, Any] | None:
    if not isinstance(obj, dict):
        errors.append(f"{path}: must be a JSON object.")
        return None
    allowed = set(order)
    unknown = [key for key in obj.keys() if key not in allowed]
    if unknown:
        errors.append(f"{path}: unknown key(s) {unknown}.")
    missing = [key for key in order if key not in obj]
    if missing:
        errors.append(f"{path}: missing required key(s) {missing}.")
    _check_canonical_order(obj, order, path, errors)
    return obj


def _scan_github_com(filename: str, text: str, errors: list[str]) -> None:
    for lineno, line in enumerate(text.splitlines(), start=1):
        if GITHUB_COM_RE.search(line):
            errors.append(
                f"{filename}:{lineno}: forbidden github.com reference found."
            )


def _validate_html_file(filename: str, text: str, errors: list[str]) -> None:
    if not text.strip():
        errors.append(f"{filename}: file is empty.")
        return
    without_comments = HTML_COMMENT_RE.sub("", text)
    if DANGEROUS_HTML_TAG_RE.search(without_comments):
        errors.append(
            f"{filename}: forbidden active HTML tag (<script>, <iframe>, <object>, <embed>, or <applet>)."
        )
    if INLINE_HANDLER_RE.search(without_comments):
        errors.append(f"{filename}: forbidden inline event handler attribute (on*=).")
    if DANGEROUS_URI_RE.search(without_comments):
        errors.append(f"{filename}: forbidden executable URI scheme.")
    visible = html_lib.unescape(HTML_TAG_RE.sub(" ", without_comments)).strip()
    if not visible:
        errors.append(f"{filename}: HTML document contains no visible text.")
    _scan_github_com(filename, text, errors)


def _validate_meta(raw_text: str, contract: dict[str, Any], errors: list[str]) -> None:
    try:
        meta = json.loads(raw_text, object_pairs_hook=_no_duplicate_keys_hook)
    except (json.JSONDecodeError, ValueError) as exc:
        errors.append(f"meta.json: invalid JSON ({exc}).")
        return

    if not isinstance(meta, dict):
        errors.append("meta.json: top-level value must be a JSON object.")
        return

    top_order: tuple[str, ...] = contract["top_level_order"]
    required_top: tuple[str, ...] = contract["required_top_level"]
    link_order: tuple[str, ...] = contract["link_order"]
    required_links: tuple[str, ...] = contract["required_links"]
    obj_orders: dict[str, tuple[str, ...]] = contract["object_orders"]
    valid_scopes: set[str] = set(contract["valid_scopes"])

    allowed_top = set(top_order)
    unknown_top = [key for key in meta.keys() if key not in allowed_top]
    if unknown_top:
        errors.append(f"meta.json: unknown top-level key(s) {unknown_top}.")

    missing_top = [key for key in required_top if key not in meta]
    if missing_top:
        errors.append(f"meta.json: missing required top-level key(s) {missing_top}.")

    _check_canonical_order(meta, top_order, "meta.json", errors)

    # Required scalar strings
    for field in ("id", "name", "tagline", "prefix", "role", "version", "updatedAt"):
        if field not in meta:
            continue
        val = meta[field]
        if not _is_nonempty_str(val):
            errors.append(f"meta.json.{field}: must be a non-empty string.")
            continue
        if field == "id" and not ID_RE.match(val):
            errors.append(
                f"meta.json.id: must match lowercase slug pattern {ID_RE.pattern!r}, got {val!r}."
            )
        elif field == "version" and not VERSION_RE.match(val):
            errors.append(
                f"meta.json.version: must be semver without leading 'v', got {val!r}."
            )
        elif field == "updatedAt" and not _is_valid_updated_at(val):
            errors.append(
                f"meta.json.updatedAt: must be a valid ISO date or timestamp, got {val!r}."
            )

    # links
    if "links" in meta:
        links = meta["links"]
        if not isinstance(links, dict):
            errors.append("meta.json.links: must be a JSON object.")
        else:
            allowed_links = set(link_order)
            unknown_links = [k for k in links.keys() if k not in allowed_links]
            if unknown_links:
                errors.append(
                    f"meta.json.links: unknown key(s) {unknown_links}."
                )
            missing_links = [k for k in required_links if k not in links]
            if missing_links:
                errors.append(
                    f"meta.json.links: missing required key(s) {missing_links}."
                )
            _check_canonical_order(links, link_order, "meta.json.links", errors)
            for lkey, lval in links.items():
                if not _is_nonempty_str(lval) or not _is_valid_http_url(lval):
                    errors.append(
                        f"meta.json.links.{lkey}: must be a valid http(s) URL, got {lval!r}."
                    )

    # highlights
    if "highlights" in meta:
        highlights = meta["highlights"]
        if not isinstance(highlights, list) or not highlights:
            errors.append("meta.json.highlights: must be a non-empty array.")
        else:
            for idx, item in enumerate(highlights):
                path = f"meta.json.highlights[{idx}]"
                checked = _check_exact_object(item, obj_orders["highlights"], path, errors)
                if checked is None:
                    continue
                for field in ("title", "description"):
                    if field in checked and not _is_nonempty_str(checked[field]):
                        errors.append(f"{path}.{field}: must be a non-empty string.")

    # commands
    if "commands" in meta:
        commands = meta["commands"]
        if not isinstance(commands, list) or not commands:
            errors.append("meta.json.commands: must be a non-empty array.")
        else:
            for idx, item in enumerate(commands):
                path = f"meta.json.commands[{idx}]"
                checked = _check_exact_object(item, obj_orders["commands"], path, errors)
                if checked is None:
                    continue
                for field in ("name", "category"):
                    if field in checked and not _is_nonempty_str(checked[field]):
                        errors.append(f"{path}.{field}: must be a non-empty string.")
                if "scope" in checked:
                    if checked["scope"] not in valid_scopes:
                        errors.append(
                            f"{path}.scope: must be one of {sorted(valid_scopes)}, "
                            f"got {checked['scope']!r}."
                        )
                if "description" in checked:
                    desc = checked["description"]
                    if not _is_nonempty_str(desc):
                        errors.append(f"{path}.description: must be a non-empty string.")
                    elif desc != desc.strip():
                        errors.append(
                            f"{path}.description: must not have leading or trailing whitespace."
                        )
                    elif not TRAILING_PUNCT_RE.search(desc):
                        errors.append(
                            f"{path}.description: must end with '.', '!', or '?', got {desc!r}."
                        )

    # Optional: reactions
    if "reactions" in meta:
        reactions = meta["reactions"]
        if not isinstance(reactions, list):
            errors.append("meta.json.reactions: must be an array.")
        else:
            for idx, item in enumerate(reactions):
                path = f"meta.json.reactions[{idx}]"
                checked = _check_exact_object(item, obj_orders["reactions"], path, errors)
                if checked is None:
                    continue
                for field in ("emoji", "description"):
                    if field in checked and not _is_nonempty_str(checked[field]):
                        errors.append(f"{path}.{field}: must be a non-empty string.")

    # Optional: badges
    if "badges" in meta:
        badges = meta["badges"]
        if not isinstance(badges, list):
            errors.append("meta.json.badges: must be an array of strings.")
        else:
            for idx, badge in enumerate(badges):
                if not _is_nonempty_str(badge):
                    errors.append(
                        f"meta.json.badges[{idx}]: must be a non-empty string."
                    )

    # Optional: permissions
    if "permissions" in meta:
        checked = _check_exact_object(
            meta["permissions"],
            obj_orders["permissions"],
            "meta.json.permissions",
            errors,
        )
        if checked is not None:
            if "integer" in checked:
                ival = checked["integer"]
                valid_int = (
                    (isinstance(ival, int) and not isinstance(ival, bool) and ival >= 0)
                    or (isinstance(ival, str) and bool(DIGITS_RE.match(ival)))
                )
                if not valid_int:
                    errors.append(
                        "meta.json.permissions.integer: must be a digit string or non-negative integer."
                    )
            for list_field in ("scopes", "intents"):
                if list_field not in checked:
                    continue
                lval = checked[list_field]
                if not isinstance(lval, list) or not all(
                    _is_nonempty_str(entry) for entry in lval
                ):
                    errors.append(
                        f"meta.json.permissions.{list_field}: must be an array of non-empty strings."
                    )

    # Optional: stats
    if "stats" in meta:
        stats = meta["stats"]
        if not isinstance(stats, list):
            errors.append("meta.json.stats: must be an array.")
        else:
            for idx, item in enumerate(stats):
                path = f"meta.json.stats[{idx}]"
                checked = _check_exact_object(item, obj_orders["stats"], path, errors)
                if checked is None:
                    continue
                if "label" in checked and not _is_nonempty_str(checked["label"]):
                    errors.append(f"{path}.label: must be a non-empty string.")
                if "value" in checked:
                    sval = checked["value"]
                    is_num = (
                        isinstance(sval, (int, float))
                        and not isinstance(sval, bool)
                        and math.isfinite(sval)
                    )
                    if not (_is_nonempty_str(sval) or is_num):
                        errors.append(
                            f"{path}.value: must be a non-empty string or finite number."
                        )

    # Optional: integrations
    if "integrations" in meta:
        integrations = meta["integrations"]
        if not isinstance(integrations, list):
            errors.append("meta.json.integrations: must be an array.")
        else:
            for idx, item in enumerate(integrations):
                path = f"meta.json.integrations[{idx}]"
                checked = _check_exact_object(
                    item, obj_orders["integrations"], path, errors
                )
                if checked is None:
                    continue
                for field in ("name", "description"):
                    if field in checked and not _is_nonempty_str(checked[field]):
                        errors.append(f"{path}.{field}: must be a non-empty string.")

    # Optional: faq
    if "faq" in meta:
        faq = meta["faq"]
        if not isinstance(faq, list):
            errors.append("meta.json.faq: must be an array.")
        else:
            for idx, item in enumerate(faq):
                path = f"meta.json.faq[{idx}]"
                checked = _check_exact_object(item, obj_orders["faq"], path, errors)
                if checked is None:
                    continue
                for field in ("question", "answer"):
                    if field in checked and not _is_nonempty_str(checked[field]):
                        errors.append(f"{path}.{field}: must be a non-empty string.")

    # Optional: changelog
    if "changelog" in meta:
        changelog = meta["changelog"]
        if not isinstance(changelog, list):
            errors.append("meta.json.changelog: must be an array.")
        else:
            for idx, item in enumerate(changelog):
                path = f"meta.json.changelog[{idx}]"
                checked = _check_exact_object(
                    item, obj_orders["changelog"], path, errors
                )
                if checked is None:
                    continue
                if "version" in checked:
                    cver = checked["version"]
                    if not _is_nonempty_str(cver) or not VERSION_RE.match(cver):
                        errors.append(
                            f"{path}.version: must be semver without leading 'v', got {cver!r}."
                        )
                if "date" in checked:
                    cdate = checked["date"]
                    if not _is_nonempty_str(cdate) or not _is_valid_iso_date(cdate):
                        errors.append(
                            f"{path}.date: must be a valid YYYY-MM-DD date, got {cdate!r}."
                        )
                if "summary" in checked and not _is_nonempty_str(checked["summary"]):
                    errors.append(f"{path}.summary: must be a non-empty string.")

    # Optional: extras
    if "extras" in meta and not isinstance(meta["extras"], dict):
        errors.append("meta.json.extras: must be a plain JSON object.")

    _scan_github_com("meta.json", raw_text, errors)


def validate_export(export_dir: Path, schema_path: Path | None = None) -> list[str]:
    """Validate an exported bot directory and return a list of error strings."""
    errors: list[str] = []
    contract = load_contract(schema_path)

    base = export_dir.resolve()
    if not base.exists() or not base.is_dir():
        return [f"Export directory does not exist or is not a directory: {export_dir}"]

    contents: dict[str, str] = {}
    for filename in REQUIRED_FILES:
        file_path = base / filename
        if not file_path.exists():
            errors.append(f"{filename}: required file is missing.")
            continue
        resolved = file_path.resolve()
        try:
            resolved.relative_to(base)
        except ValueError:
            errors.append(f"{filename}: path escapes export directory.")
            continue
        if not resolved.is_file():
            errors.append(f"{filename}: path is not a regular file.")
            continue
        try:
            contents[filename] = resolved.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"{filename}: invalid UTF-8 ({exc}).")

    if "meta.json" in contents:
        _validate_meta(contents["meta.json"], contract, errors)

    if "README.md" in contents:
        readme_text = contents["README.md"]
        if not readme_text.strip():
            errors.append("README.md: file is empty.")
        else:
            _scan_github_com("README.md", readme_text, errors)

    for html_name in ("terms.html", "privacy.html"):
        if html_name in contents:
            _validate_html_file(html_name, contents[html_name], errors)

    _validate_optional_icon(base, errors)

    return errors


def _matches_icon_magic(filename: str, data: bytes) -> bool:
    if filename == "icon.png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if filename == "icon.webp":
        return len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    if filename == "icon.jpg":
        return data.startswith(b"\xff\xd8\xff")
    return False


def _validate_optional_icon(base: Path, errors: list[str]) -> None:
    present: list[str] = []
    for filename in OPTIONAL_ICON_FILES:
        file_path = base / filename
        if not file_path.exists() and not file_path.is_symlink():
            continue
        present.append(filename)
        resolved = file_path.resolve()
        try:
            resolved.relative_to(base)
        except ValueError:
            errors.append(f"{filename}: path escapes export directory.")
            continue
        if not resolved.is_file():
            errors.append(f"{filename}: path is not a regular file.")
            continue
        size = resolved.stat().st_size
        if size == 0:
            errors.append(f"{filename}: icon file is empty.")
            continue
        if size > MAX_ICON_BYTES:
            errors.append(
                f"{filename}: icon file is {size} bytes (max {MAX_ICON_BYTES} bytes)."
            )
            continue
        data = resolved.read_bytes()
        if not _matches_icon_magic(filename, data):
            errors.append(
                f"{filename}: file contents do not match a valid {filename.split('.')[-1].upper()} image."
            )
    if len(present) > 1:
        errors.append(
            f"Multiple optional icon files found ({', '.join(present)}); keep only one."
        )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate an exported Discord bot website directory."
    )
    parser.add_argument(
        "export_dir",
        type=Path,
        help="Path to the directory containing meta.json, README.md, terms.html, and privacy.html.",
    )
    parser.add_argument(
        "--schema",
        type=Path,
        default=None,
        help="Optional explicit path to bot-meta.schema.json.",
    )
    args = parser.parse_args(argv)

    errors = validate_export(args.export_dir, args.schema)
    if errors:
        print(f"Validation failed with {len(errors)} error(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"Validation passed: {args.export_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
