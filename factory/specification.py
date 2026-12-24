"""Require the structure of the shipped Specify reference at ingestion."""

import re

from .store import ROOT

REFERENCE = ROOT.parent / "skills/specify/references/spec.md"


def cells(line):
    return [cell.strip() for cell in re.split(r"(?<!\\)\|", line.strip()[1:-1])]


def validate_spec(text):
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Expected a complete Specify Markdown document")
    template = REFERENCE.read_text(encoding="utf-8")
    markers = tuple(
        line.split(" — ")[0] for line in template.splitlines() if line.startswith("**")
    )
    lines = text.strip().splitlines()
    if not re.match(r"^#\s+\S", lines[0]) or lines[0] == template.splitlines()[0]:
        raise ValueError("Use skills/specify/references/spec.md with a completed title")
    cursor = 1
    for reference in template.splitlines():
        if reference.startswith("**"):
            label = reference.split("**")[1]
            marker = f"**{label}**"
            while cursor < len(lines) and not lines[cursor].startswith(marker):
                cursor += 1
            if cursor == len(lines):
                raise ValueError(f"Missing or misplaced Specify section: {label}")
            original = lines[cursor]
            content = original[len(marker) :].strip(" —-:")
            cursor += 1
            while not content and cursor < len(lines):
                content = lines[cursor].strip()
                if content.startswith(markers) or content.startswith("| ID "):
                    content = ""
                    break
                cursor += 1
            if not content or original == reference:
                raise ValueError(f"Complete the Specify section: {label}")
        elif reference.startswith("| ID "):
            header = cells(reference)
            while cursor < len(lines) and cells(lines[cursor]) != header:
                cursor += 1
            if cursor + 1 >= len(lines):
                raise ValueError(f"Expected Specify acceptance table: {reference}")
            separator = cells(lines[cursor + 1])
            if len(separator) != len(header) or not all(
                re.fullmatch(r":?-{3,}:?", s) for s in separator
            ):
                raise ValueError("Invalid acceptance table separator")
            cursor += 2
            ids = set()
            while cursor < len(lines) and lines[cursor].strip().startswith("|"):
                row = cells(lines[cursor])
                if (
                    not lines[cursor].rstrip().endswith("|")
                    or len(row) != len(header)
                    or not all(row)
                    or row[0] in ids
                ):
                    raise ValueError(
                        "Fill all five columns and use unique acceptance IDs"
                    )
                ids.add(row[0])
                cursor += 1
            if not ids:
                raise ValueError("Missing acceptance cases")
