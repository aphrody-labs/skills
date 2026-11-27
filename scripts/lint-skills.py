#!/usr/bin/env python3
"""Strict Antigravity skill linter for aphrody-skills and aphrody-plugins."""
import os
import re
import sys

SKIP_DIRS = {".git", ".github", "scripts"}
MAX_BODY_BYTES = 24000


def lint_skills_root(root: str) -> list[str]:
    errors: list[str] = []
    count = 0
    for entry in sorted(os.listdir(root)):
        if entry in SKIP_DIRS or entry.startswith("."):
            continue
        dp = os.path.join(root, entry)
        if not os.path.isdir(dp):
            continue
        sm = os.path.join(dp, "SKILL.md")
        if not os.path.isfile(sm):
            errors.append(f"MISSING_SKILL_MD: {dp}")
            continue
        count += 1
        raw = open(sm, "rb").read()
        if b"\r\n" in raw:
            errors.append(f"CRLF: {sm}")
        text = raw.decode("utf-8")
        m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
        if not m:
            errors.append(f"NO_FRONTMATTER: {sm}")
            continue
        fm, body = m.group(1), m.group(2)
        nm = re.search(r"^name:\s*(.+)$", fm, re.M)
        dm = re.search(r"^description:\s*(.+)$", fm, re.M)
        fm_name = nm.group(1).strip().strip("\"'") if nm else None
        if fm_name != entry:
            errors.append(f"NAME_MISMATCH: {sm} ({fm_name} != {entry})")
        if not dm:
            errors.append(f"NO_DESC: {sm}")
        blen = len(body.encode("utf-8"))
        if blen > MAX_BODY_BYTES:
            errors.append(f"OVER_24KB: {sm} ({blen}B > {MAX_BODY_BYTES}B)")
        clean = re.sub(r"```.*?```", "", body, flags=re.S)
        for lm in re.finditer(r"\[[^\]]*\]\(([^)\s]+)", clean):
            tgt = lm.group(1)
            if tgt.startswith(("http://", "https://", "mailto:", "#", "file://", "customization://")):
                continue
            tp = tgt.split("#")[0].split("?")[0]
            if not tp or any(c in tp for c in "<{$"):
                continue
            if not os.path.exists(os.path.normpath(os.path.join(dp, tp))):
                errors.append(f"BROKEN_LINK: {sm} -> {tgt}")

    for r, ds, fs in os.walk(root):
        if ".git" in ds:
            ds.remove(".git")
        if "__pycache__" in ds:
            errors.append(f"PYCACHE: {os.path.join(r, '__pycache__')}")
        for f in fs:
            if f.endswith(".pyc") or f == ".DS_Store":
                errors.append(f"JUNK: {os.path.join(r, f)}")

    print(f"Linted {count} skills under {root}: {len(errors)} error(s)")
    return errors


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "."
    errs = lint_skills_root(target)
    for e in errs:
        print(f"  ERR: {e}", file=sys.stderr)
    sys.exit(1 if errs else 0)
