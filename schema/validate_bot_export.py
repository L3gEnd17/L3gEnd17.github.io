#!/usr/bin/env python3
"""Validate exported bot directories against schema/bot-meta.schema.json.

Pure Python 3.12 standard library implementation with exact JSON line numbers,
strict key-ordering checks, and privacy checks (no github.com URLs).
"""

from __future__ import annotations

import argparse
from datetime import datetime
import json
from pathlib import Path
import re
import sys
from typing import Any
from urllib.parse import urlparse

REQUIRED_FILES = ("meta.json", "README.md", "terms.html", "privacy.html")

TOP_LEVEL_REQUIRED = (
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

TOP_LEVEL_OPTIONAL = (
    "reactions",
    "badges",
    "permissions",
    "stats",
    "integrations",
    "faq",
    "changelog",
    "extras",
)

TOP_LEVEL_ORDER = TOP_LEVEL_REQUIRED + TOP_LEVEL_OPTIONAL

LINKS_REQUIRED = ("developer", "support")
LINKS_OPTIONAL = ("invite", "community", "website", "docs", "status")
LINKS_ORDER = LINKS_REQUIRED + LINKS_OPTIONAL

HIGHLIGHT_KEYS = ("title", "description")
COMMAND_KEYS = ("name", "category", "scope", "description")
REACTION_KEYS = ("emoji", "description")
PERMISSIONS_KEYS = ("integer", "scopes", "intents")
STAT_KEYS = ("label", "value")
INTEGRATION_KEYS = ("name", "description")
FAQ_KEYS = ("question", "answer")
CHANGELOG_KEYS = ("version", "date", "summary")

VALID_SCOPES = ("Global", "Server", "Channel")

BOT_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]*$")
ISO_UTC_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$")
ISO_DATE_OR_UTC_RE = re.compile(r"^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$")
DIGITS_RE = re.compile(r"^\d+$")
TRAILING_PUNCT_RE = re.compile(r"[.!?]$")
GITHUB_DOMAIN_RE = re.compile(r"github\.com", re.IGNORECASE)


class ValidationErrorCollector:
    def __init__(self, base_dir: Path) -> None:
        self.base_dir = base_dir
        self.errors: list[str] = []

    def add(self, file_path: Path, message: str, line: int | None = None) -> None:
        try:
            display_path = file_path.relative_to(Path.cwd())
        except ValueError:
            display_path = file_path
        loc = f"{display_path}:{line}" if line is not None else str(display_path)
        self.errors.append(f"{loc}: {message}")


def index_object_lines(text: str) -> dict[tuple[str | int, ...], int]:
    """Parse JSON object key line numbers by path using a lightweight token scanner."""
    lines_by_path: dict[tuple[str | int, ...], int] = {}
    token_re = re.compile(
        r'(?P<string>"(?:\\.|[^"\\])*")'
        r"|(?P<lbrace>\{)"
        r"|(?P<rbrace>\})"
        r"|(?P<lbracket>\[)"
        r"|(?P<rbracket>\])"
        r"|(?P<colon>:)"
        r"|(?P<comma>,)"
        r"|(?P<newline>\n)"
        r"|(?P<other>[^\s\{\}\[\]:,\"\n]+)"
    )

    line = 1
    # Stack entries: [container_type ('obj'|'arr'), path_tuple, expect_key, array_index, pending_key]
    stack: list[list[Any]] = []

    for match in token_re.finditer(text):
        kind = match.lastgroup
        if kind == "newline":
            line += 1
            continue
        if kind == "lbrace":
            if stack and stack[-1][0] == "arr":
                idx = stack[-1][3]
                child_path = stack[-1][1] + (idx,)
                stack.append(["obj", child_path, True, 0, None])
            elif stack and stack[-1][0] == "obj" and stack[-1][4] is not None:
                child_path = stack[-1][1] + (stack[-1][4],)
                stack[-1][4] = None
                stack.append(["obj", child_path, True, 0, None])
            else:
                stack.append(["obj", (), True, 0, None])
            continue
        if kind == "lbracket":
            if stack and stack[-1][0] == "arr":
                idx = stack[-1][3]
                child_path = stack[-1][1] + (idx,)
                stack.append(["arr", child_path, False, 0, None])
            elif stack and stack[-1][0] == "obj" and stack[-1][4] is not None:
                child_path = stack[-1][1] + (stack[-1][4],)
                stack[-1][4] = None
                stack.append(["arr", child_path, False, 0, None])
            else:
                stack.append(["arr", (), False, 0, None])
            continue
        if kind == "rbrace" or kind == "rbracket":
            if stack:
                stack.pop()
            continue
        if kind == "comma":
            if stack:
                if stack[-1][0] == "obj":
                    stack[-1][2] = True
                    stack[-1][4] = None
                elif stack[-1][0] == "arr":
                    stack[-1][3] += 1
            continue
        if kind == "colon":
            if stack and stack[-1][0] == "obj":
                stack[-1][2] = False
            continue
        if kind == "string":
            raw = match.group("string")
            if stack and stack[-1][0] == "obj" and stack[-1][2]:
                try:
                    decoded = json.loads(raw)
                except json.JSONDecodeError:
                    decoded = raw.strip('"')
                path = stack[-1][1] + (decoded,)
                lines_by_path.setdefault(path, line)
                stack[-1][4] = decoded
            elif stack and stack[-1][0] == "arr":
                path = stack[-1][1] + (stack[-1][3],)
                lines_by_path.setdefault(path, line)
            continue

    return lines_by_path


def parse_json_no_duplicates(
    text: str, meta_path: Path, collector: ValidationErrorCollector
) -> Any | None:
    def reject_duplicates(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for key, value in pairs:
            if key in result:
                collector.add(meta_path, f"Duplicate JSON key '{key}'", line=None)
            result[key] = value
        return result

    try:
        return json.loads(text, object_pairs_hook=reject_duplicates)
    except json.JSONDecodeError as exc:
        collector.add(meta_path, f"Invalid JSON: {exc.msg}", line=exc.lineno)
        return None


def is_non_empty_string(value: Any) -> bool:
    return isinstance(value, str) and len(value.strip()) > 0


def is_valid_https_url(value: Any) -> bool:
    if not isinstance(value, str) or not value or any(ch.isspace() for ch in value):
        return False
    parsed = urlparse(value)
    return parsed.scheme == "https" and bool(parsed.netloc)


def is_valid_iso_utc(value: Any) -> bool:
    if not isinstance(value, str) or not ISO_UTC_RE.match(value):
        return False
    try:
        datetime.fromisoformat(value.replace("Z", "+00:00"))
        return True
    except ValueError:
        return False


def is_valid_iso_date_or_utc(value: Any) -> bool:
    if not isinstance(value, str) or not ISO_DATE_OR_UTC_RE.match(value):
        return False
    try:
        if "T" in value:
            datetime.fromisoformat(value.replace("Z", "+00:00"))
        else:
            datetime.strptime(value, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def format_path(path: tuple[str | int, ...]) -> str:
    if not path:
        return "<root>"
    out = ""
    for part in path:
        if isinstance(part, int):
            out += f"[{part}]"
        else:
            out += f".{part}" if out else part
    return out


def check_object_keys_and_order(
    obj: dict[str, Any],
    *,
    required_keys: tuple[str, ...],
    expected_order: tuple[str, ...],
    path: tuple[str | int, ...],
    meta_path: Path,
    line_map: dict[tuple[str | int, ...], int],
    collector: ValidationErrorCollector,
) -> None:
    allowed = set(expected_order)
    actual_keys = list(obj.keys())
    parent_line = line_map.get(path)

    for key in actual_keys:
        if key not in allowed:
            collector.add(
                meta_path,
                f"Unknown key '{format_path(path + (key,))}'. Allowed keys in order: {list(expected_order)}",
                line=line_map.get(path + (key,), parent_line),
            )

    for key in required_keys:
        if key not in obj:
            collector.add(
                meta_path,
                f"Missing required key '{format_path(path + (key,))}'",
                line=parent_line,
            )

    present_known = [key for key in actual_keys if key in allowed]
    expected_present = [key for key in expected_order if key in present_known]
    if present_known != expected_present:
        first_mismatch_key = next(
            actual for actual, expected in zip(present_known, expected_present) if actual != expected
        )
        collector.add(
            meta_path,
            (
                f"Invalid key order in '{format_path(path)}'. "
                f"Got {present_known}, expected {expected_present}"
            ),
            line=line_map.get(path + (first_mismatch_key,), parent_line),
        )


def validate_object_list(
    value: Any,
    *,
    field_name: str,
    keys: tuple[str, ...],
    meta_path: Path,
    line_map: dict[tuple[str | int, ...], int],
    collector: ValidationErrorCollector,
    min_items: int = 0,
) -> list[tuple[int, dict[str, Any]]]:
    field_path = (field_name,)
    field_line = line_map.get(field_path)
    if not isinstance(value, list):
        collector.add(meta_path, f"'{field_name}' must be an array", line=field_line)
        return []
    if len(value) < min_items:
        collector.add(
            meta_path,
            f"'{field_name}' must contain at least {min_items} item(s)",
            line=field_line,
        )
        return []

    valid_items: list[tuple[int, dict[str, Any]]] = []
    for idx, item in enumerate(value):
        item_path = (field_name, idx)
        item_line = line_map.get(item_path, field_line)
        if not isinstance(item, dict):
            collector.add(
                meta_path,
                f"'{format_path(item_path)}' must be an object with keys {list(keys)}",
                line=item_line,
            )
            continue
        check_object_keys_and_order(
            item,
            required_keys=keys,
            expected_order=keys,
            path=item_path,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        )
        valid_items.append((idx, item))
    return valid_items


def validate_string_list(
    value: Any,
    *,
    path: tuple[str | int, ...],
    meta_path: Path,
    line_map: dict[tuple[str | int, ...], int],
    collector: ValidationErrorCollector,
) -> None:
    field_line = line_map.get(path)
    if not isinstance(value, list):
        collector.add(meta_path, f"'{format_path(path)}' must be an array of strings", line=field_line)
        return
    for idx, item in enumerate(value):
        item_path = path + (idx,)
        if not is_non_empty_string(item):
            collector.add(
                meta_path,
                f"'{format_path(item_path)}' must be a non-empty string",
                line=line_map.get(item_path, field_line),
            )


def validate_bot_folder(bot_dir: Path) -> list[str]:
    collector = ValidationErrorCollector(bot_dir)

    if not bot_dir.exists() or not bot_dir.is_dir():
        collector.add(bot_dir, "Bot folder does not exist or is not a directory")
        return collector.errors

    folder_name = bot_dir.name
    if not BOT_ID_RE.match(folder_name):
        collector.add(
            bot_dir,
            f"Folder name '{folder_name}' must be lowercase alphanumeric (allowing '-' or '_')",
        )

    file_contents: dict[str, str] = {}
    for filename in REQUIRED_FILES:
        file_path = bot_dir / filename
        if not file_path.is_file():
            collector.add(file_path, f"Missing required exported file '{filename}'")
            continue
        try:
            content = file_path.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            collector.add(file_path, f"File is not valid UTF-8: {exc}")
            continue
        if not content.strip():
            collector.add(file_path, f"Required file '{filename}' must not be empty")
        file_contents[filename] = content

        # Reject any github.com URL/reference across every exported file.
        for lineno, line in enumerate(content.splitlines(), start=1):
            if GITHUB_DOMAIN_RE.search(line):
                collector.add(
                    file_path,
                    "Forbidden 'github.com' reference found in exported file",
                    line=lineno,
                )

    meta_text = file_contents.get("meta.json")
    if meta_text is None:
        return collector.errors

    meta_path = bot_dir / "meta.json"
    meta = parse_json_no_duplicates(meta_text, meta_path, collector)
    if meta is None:
        return collector.errors

    if not isinstance(meta, dict):
        collector.add(meta_path, "Root value of meta.json must be a JSON object", line=1)
        return collector.errors

    line_map = index_object_lines(meta_text)

    check_object_keys_and_order(
        meta,
        required_keys=TOP_LEVEL_REQUIRED,
        expected_order=TOP_LEVEL_ORDER,
        path=(),
        meta_path=meta_path,
        line_map=line_map,
        collector=collector,
    )

    # Required core scalar fields
    if "id" in meta:
        bot_id = meta["id"]
        if not isinstance(bot_id, str) or not BOT_ID_RE.match(bot_id):
            collector.add(
                meta_path,
                "'id' must be a non-empty lowercase string matching ^[a-z0-9][a-z0-9_-]*$",
                line=line_map.get(("id",)),
            )
        elif bot_id != folder_name:
            collector.add(
                meta_path,
                f"'id' ('{bot_id}') must exactly match folder name ('{folder_name}')",
                line=line_map.get(("id",)),
            )

    for str_field in ("name", "tagline", "role"):
        if str_field in meta and not is_non_empty_string(meta[str_field]):
            collector.add(
                meta_path,
                f"'{str_field}' must be a non-empty string",
                line=line_map.get((str_field,)),
            )

    if "prefix" in meta and not isinstance(meta["prefix"], str):
        collector.add(
            meta_path,
            "'prefix' must be a string (use '' for slash-only bots)",
            line=line_map.get(("prefix",)),
        )

    if "version" in meta:
        version = meta["version"]
        if version is not None and not is_non_empty_string(version):
            collector.add(
                meta_path,
                "'version' must be a non-empty string or null",
                line=line_map.get(("version",)),
            )

    if "updatedAt" in meta and not is_valid_iso_utc(meta["updatedAt"]):
        collector.add(
            meta_path,
            "'updatedAt' must be a valid ISO-8601 UTC timestamp (e.g. '2026-12-19T12:00:00Z')",
            line=line_map.get(("updatedAt",)),
        )

    # links
    if "links" in meta:
        links = meta["links"]
        if not isinstance(links, dict):
            collector.add(meta_path, "'links' must be an object", line=line_map.get(("links",)))
        else:
            check_object_keys_and_order(
                links,
                required_keys=LINKS_REQUIRED,
                expected_order=LINKS_ORDER,
                path=("links",),
                meta_path=meta_path,
                line_map=line_map,
                collector=collector,
            )
            for link_key, link_val in links.items():
                if link_key in LINKS_ORDER and not is_valid_https_url(link_val):
                    collector.add(
                        meta_path,
                        f"'links.{link_key}' must be a valid https:// URL",
                        line=line_map.get(("links", link_key), line_map.get(("links",))),
                    )

    # highlights (non-empty array of { title, description })
    if "highlights" in meta:
        for idx, item in validate_object_list(
            meta["highlights"],
            field_name="highlights",
            keys=HIGHLIGHT_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
            min_items=1,
        ):
            for key in HIGHLIGHT_KEYS:
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'highlights[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("highlights", idx, key), line_map.get(("highlights", idx))),
                    )

    # commands (array of { name, category, scope, description })
    if "commands" in meta:
        for idx, item in validate_object_list(
            meta["commands"],
            field_name="commands",
            keys=COMMAND_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
            min_items=0,
        ):
            for key in ("name", "category"):
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'commands[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("commands", idx, key), line_map.get(("commands", idx))),
                    )
            if "scope" in item and item["scope"] not in VALID_SCOPES:
                collector.add(
                    meta_path,
                    (
                        f"'commands[{idx}].scope' must be one of {list(VALID_SCOPES)}, "
                        f"got {item['scope']!r}"
                    ),
                    line=line_map.get(("commands", idx, "scope"), line_map.get(("commands", idx))),
                )
            if "description" in item:
                desc = item["description"]
                desc_line = line_map.get(("commands", idx, "description"), line_map.get(("commands", idx)))
                if not is_non_empty_string(desc):
                    collector.add(
                        meta_path,
                        f"'commands[{idx}].description' must be a non-empty string",
                        line=desc_line,
                    )
                elif not TRAILING_PUNCT_RE.search(desc.strip()):
                    collector.add(
                        meta_path,
                        f"'commands[{idx}].description' must end with '.', '!', or '?'",
                        line=desc_line,
                    )

    # Optional: reactions
    if "reactions" in meta:
        for idx, item in validate_object_list(
            meta["reactions"],
            field_name="reactions",
            keys=REACTION_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        ):
            for key in REACTION_KEYS:
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'reactions[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("reactions", idx, key), line_map.get(("reactions", idx))),
                    )

    # Optional: badges
    if "badges" in meta:
        validate_string_list(
            meta["badges"],
            path=("badges",),
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        )

    # Optional: permissions
    if "permissions" in meta:
        perms = meta["permissions"]
        perms_line = line_map.get(("permissions",))
        if not isinstance(perms, dict):
            collector.add(meta_path, "'permissions' must be an object", line=perms_line)
        else:
            check_object_keys_and_order(
                perms,
                required_keys=PERMISSIONS_KEYS,
                expected_order=PERMISSIONS_KEYS,
                path=("permissions",),
                meta_path=meta_path,
                line_map=line_map,
                collector=collector,
            )
            if "integer" in perms:
                if not isinstance(perms["integer"], str) or not DIGITS_RE.match(perms["integer"]):
                    collector.add(
                        meta_path,
                        "'permissions.integer' must be a numeric digit string",
                        line=line_map.get(("permissions", "integer"), perms_line),
                    )
            if "scopes" in perms:
                validate_string_list(
                    perms["scopes"],
                    path=("permissions", "scopes"),
                    meta_path=meta_path,
                    line_map=line_map,
                    collector=collector,
                )
            if "intents" in perms:
                validate_string_list(
                    perms["intents"],
                    path=("permissions", "intents"),
                    meta_path=meta_path,
                    line_map=line_map,
                    collector=collector,
                )

    # Optional: stats
    if "stats" in meta:
        for idx, item in validate_object_list(
            meta["stats"],
            field_name="stats",
            keys=STAT_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        ):
            for key in STAT_KEYS:
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'stats[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("stats", idx, key), line_map.get(("stats", idx))),
                    )

    # Optional: integrations
    if "integrations" in meta:
        for idx, item in validate_object_list(
            meta["integrations"],
            field_name="integrations",
            keys=INTEGRATION_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        ):
            for key in INTEGRATION_KEYS:
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'integrations[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("integrations", idx, key), line_map.get(("integrations", idx))),
                    )

    # Optional: faq
    if "faq" in meta:
        for idx, item in validate_object_list(
            meta["faq"],
            field_name="faq",
            keys=FAQ_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        ):
            for key in FAQ_KEYS:
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'faq[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("faq", idx, key), line_map.get(("faq", idx))),
                    )

    # Optional: changelog
    if "changelog" in meta:
        for idx, item in validate_object_list(
            meta["changelog"],
            field_name="changelog",
            keys=CHANGELOG_KEYS,
            meta_path=meta_path,
            line_map=line_map,
            collector=collector,
        ):
            for key in ("version", "summary"):
                if key in item and not is_non_empty_string(item[key]):
                    collector.add(
                        meta_path,
                        f"'changelog[{idx}].{key}' must be a non-empty string",
                        line=line_map.get(("changelog", idx, key), line_map.get(("changelog", idx))),
                    )
            if "date" in item and not is_valid_iso_date_or_utc(item["date"]):
                collector.add(
                    meta_path,
                    f"'changelog[{idx}].date' must be YYYY-MM-DD or an ISO-8601 UTC timestamp",
                    line=line_map.get(("changelog", idx, "date"), line_map.get(("changelog", idx))),
                )

    # Optional: extras
    if "extras" in meta and not isinstance(meta["extras"], dict):
        collector.add(
            meta_path,
            "'extras' must be a plain JSON object",
            line=line_map.get(("extras",)),
        )

    return collector.errors


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate one or more exported bot folders under src/data/bots/<bot-id>/."
    )
    parser.add_argument(
        "bot_dirs",
        nargs="+",
        type=Path,
        help="Path(s) to bot export folder(s) (e.g. src/data/bots/luca).",
    )
    args = parser.parse_args(argv)

    all_errors: list[str] = []
    for bot_dir in args.bot_dirs:
        errors = validate_bot_folder(bot_dir)
        if errors:
            all_errors.extend(errors)
        else:
            print(f"OK: {bot_dir}")

    if all_errors:
        for err in all_errors:
            print(f"ERROR: {err}", file=sys.stderr)
        print(f"\nValidation failed with {len(all_errors)} error(s).", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
