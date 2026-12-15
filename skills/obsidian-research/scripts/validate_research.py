#!/usr/bin/env python3
"""Validate the Research/ area of an Obsidian vault against "Quy ước Research".

Checks every note under <vault>/Research:
  - frontmatter parses; required properties per `type`; allowed enum values
  - note sits in the folder that matches its type
  - `topics` entries link to existing topic notes
  - topic `prefix` is unique; report file name starts with "<prefix of first topic> - "
  - breadcrumb line `↑ [[Research]]` present
  - mermaid flowcharts use the colour classes (warning only)
  - every wikilink / embed resolves to a file in the vault (and heading anchors exist)

Usage: validate_research.py [--vault PATH] [--quiet]
Exit code 0 = no errors (warnings allowed), 1 = errors found.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:  # pragma: no cover
    print("PyYAML is required: pip install pyyaml", file=sys.stderr)
    sys.exit(2)

TYPES = {"topic": "Topics", "report": "Reports", "concept": "Concepts", "source": "Sources"}
META_TYPES = {"index", "meta"}
STATUS = {"seed", "draft", "done", "outdated"}
READ = {"full", "partial", "via-search", "unread"}
SOURCE_TYPES = {"paper", "article", "blog", "repo", "docs", "book", "video", "rfc", "internal-doc"}
REQUIRED = {
    "topic": ["type", "prefix", "summary", "status", "created", "updated"],
    "report": ["type", "topics", "summary", "status", "question", "created", "updated"],
    "concept": ["type", "topics", "summary", "status", "created", "updated"],
    "source": ["type", "topics", "summary", "status", "source_type", "url", "read", "created", "updated"],
}
LINK_RE = re.compile(r"!?\[\[([^\]|#^]*)(?:#([^\]|]*))?(?:\^[^\]|]*)?(?:\|[^\]]*)?\]\]")
FENCE_RE = re.compile(r"^(```|~~~)")
BAD_NAME_CHARS = set('\\/:*?"<>|#^[]')


def default_vault():
    cfg = Path.home() / ".config/obsidian/obsidian.json"
    try:
        vaults = json.loads(cfg.read_text())["vaults"].values()
        open_ = [v for v in vaults if v.get("open")] or list(vaults)
        return Path(open_[0]["path"])
    except Exception:
        return None


def split_frontmatter(text):
    if not text.startswith("---\n"):
        return None, text
    end = text.find("\n---", 4)
    if end == -1:
        return None, text
    return text[4:end], text[end + 4:]


def strip_code(body):
    out, fenced = [], False
    for line in body.splitlines():
        if FENCE_RE.match(line.strip()):
            fenced = not fenced
            continue
        if not fenced:
            out.append(re.sub(r"`[^`]*`", "", line))
    return "\n".join(out)


def headings(text):
    _, body = split_frontmatter(text)
    hs, fenced = set(), False
    for line in body.splitlines():
        if FENCE_RE.match(line.strip()):
            fenced = not fenced
            continue
        m = None if fenced else re.match(r"^#{1,6}\s+(.*?)\s*#*\s*$", line)
        if m:
            hs.add(m.group(1).strip())
    return hs


def link_targets(value):
    vals = value if isinstance(value, list) else [value]
    out = []
    for v in vals:
        if isinstance(v, str):
            out += [m.group(1).strip() for m in LINK_RE.finditer(v)]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vault", type=Path, default=None)
    ap.add_argument("--quiet", action="store_true", help="only print problems")
    args = ap.parse_args()
    vault = args.vault or default_vault()
    if not vault or not (vault / "Research").is_dir():
        print(f"Research/ not found in vault: {vault}", file=sys.stderr)
        return 2
    research = vault / "Research"

    # index of all vault files by basename (md without ext, others with ext)
    index = {}
    for p in vault.rglob("*"):
        if p.is_file() and ".obsidian" not in p.parts and ".git" not in p.parts and ".trash" not in p.parts:
            index.setdefault(p.stem if p.suffix == ".md" else p.name, []).append(p)
            index.setdefault(p.name, []).append(p)

    errors, warnings, notes = [], [], {}
    for p in sorted(research.rglob("*.md")):
        rel = p.relative_to(vault)
        text = p.read_text(encoding="utf-8")
        fm_raw, body = split_frontmatter(text)
        if fm_raw is None:
            errors.append(f"{rel}: missing frontmatter")
            continue
        try:
            fm = yaml.safe_load(fm_raw) or {}
        except yaml.YAMLError as e:
            errors.append(f"{rel}: invalid YAML frontmatter: {e}")
            continue
        notes[p] = (fm, text)
        t = fm.get("type")
        if t in META_TYPES:
            continue
        if t not in TYPES:
            errors.append(f"{rel}: type={t!r} not in {sorted(TYPES)}")
            continue
        for key in REQUIRED[t]:
            if fm.get(key) in (None, "", []):
                errors.append(f"{rel}: missing required property '{key}'")
        if p.parent != research / TYPES[t]:
            errors.append(f"{rel}: type '{t}' must live in Research/{TYPES[t]}/")
        if fm.get("status") and fm["status"] not in STATUS:
            errors.append(f"{rel}: status={fm['status']!r} not in {sorted(STATUS)}")
        if t == "source":
            if fm.get("read") and fm["read"] not in READ:
                errors.append(f"{rel}: read={fm['read']!r} not in {sorted(READ)}")
            if fm.get("source_type") and fm["source_type"] not in SOURCE_TYPES:
                errors.append(f"{rel}: source_type={fm['source_type']!r} not in {sorted(SOURCE_TYPES)}")
            if fm.get("read") in ("via-search", "partial", "unread"):
                warnings.append(f"{rel}: read={fm['read']} — verify before citing as fact")
        if t != "topic":
            for target in link_targets(fm.get("topics", [])):
                hits = [h for h in index.get(target, []) if h.parent == research / "Topics"]
                if not hits:
                    errors.append(f"{rel}: topics → [[{target}]] is not a note in Research/Topics/")
        if "↑ [[Research]]" not in body:
            warnings.append(f"{rel}: missing breadcrumb line '↑ [[Research]] · [[<Topic>]]'")
        for i, block in enumerate(re.findall(r"```mermaid\n(.*?)```", body, flags=re.S)):
            first = block.strip().splitlines()[0] if block.strip() else ""
            if re.match(r"(flowchart|graph)\b", first) and "classDef" not in block:
                warnings.append(f"{rel}: mermaid #{i} has no colour classes (see Quy ước Research, mục 8)")
        if set(p.stem) & BAD_NAME_CHARS:
            errors.append(f"{rel}: file name contains a forbidden character")

    # topic prefixes: unique, and report names must start with "<prefix> - "
    prefixes = {}
    for p, (fm, _) in notes.items():
        if fm.get("type") == "topic" and fm.get("prefix"):
            pre = str(fm["prefix"]).strip()
            if pre in prefixes.values():
                errors.append(f"{p.relative_to(vault)}: prefix '{pre}' is already used by another topic")
            prefixes[p.stem] = pre
    for p, (fm, _) in notes.items():
        if fm.get("type") != "report":
            continue
        targets = link_targets(fm.get("topics", []))
        if not targets:
            continue
        pre = prefixes.get(targets[0])
        if pre and not p.stem.startswith(pre + " - "):
            errors.append(f"{p.relative_to(vault)}: report name must start with '{pre} - ' (prefix of first topic [[{targets[0]}]])")

    # wikilinks (body + frontmatter) for every Research note
    for p, (fm, text) in notes.items():
        rel = p.relative_to(vault)
        fm_raw, body = split_frontmatter(text)
        scan = strip_code(body) + "\n" + (fm_raw or "")
        for m in LINK_RE.finditer(scan):
            target, anchor = m.group(1).strip(), m.group(2)
            if not target:  # same-note anchor
                dest = p
            else:
                key = target.split("/")[-1]
                cands = sorted(set(index.get(key) or index.get(key + ".md") or []))
                if not cands:
                    errors.append(f"{rel}: broken link [[{target}]]")
                    continue
                if len(cands) > 1 and "/" not in target:
                    warnings.append(f"{rel}: ambiguous link [[{target}]] → {len(cands)} files")
                dest = cands[0]
            if anchor and dest.suffix == ".md":
                if anchor.strip() not in headings(dest.read_text(encoding="utf-8")):
                    errors.append(f"{rel}: heading not found [[{target}#{anchor}]]")

    counts = {}
    for fm, _ in notes.values():
        counts[fm.get("type")] = counts.get(fm.get("type"), 0) + 1
    if not args.quiet:
        print(f"Vault: {vault}")
        print("Notes: " + ", ".join(f"{k}={v}" for k, v in sorted(counts.items(), key=lambda kv: str(kv[0]))))
    for w in warnings:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    if not args.quiet or errors:
        print(f"Result: {len(errors)} error(s), {len(warnings)} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
