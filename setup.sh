#!/usr/bin/env bash
# One-time setup per machine: make ~/.claude/skills a symlink to ~/.agents/skills.
# Real skill folders already in ~/.claude/skills are moved into ~/.agents/skills
# (unless a skill with the same name exists there, then the script stops).
set -euo pipefail

SRC="$HOME/.agents/skills"
DST="$HOME/.claude/skills"
TARGET="../.agents/skills"

if [ -L "$DST" ]; then
  [ "$(readlink "$DST")" = "$TARGET" ] && { echo "already linked"; exit 0; }
  rm "$DST"
elif [ -d "$DST" ]; then
  for entry in "$DST"/* "$DST"/.[!.]*; do
    [ -e "$entry" ] || [ -L "$entry" ] || continue
    name="$(basename "$entry")"
    if [ -L "$entry" ]; then
      rm "$entry"                       # old per-skill symlink
    elif [ -e "$SRC/$name" ]; then
      echo "conflict: $name exists in both $DST and $SRC; resolve it, then re-run" >&2
      exit 1
    else
      mv "$entry" "$SRC/$name"
      echo "moved: $name"
    fi
  done
  rmdir "$DST"
fi

mkdir -p "$(dirname "$DST")"
ln -s "$TARGET" "$DST"
echo "linked: $DST -> $TARGET"
