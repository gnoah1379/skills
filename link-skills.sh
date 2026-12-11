#!/usr/bin/env bash
# Link every skill in ~/.agents/skills into ~/.claude/skills (relative symlinks)
# and remove broken symlinks there. Safe to re-run after `git pull`.
set -euo pipefail

SRC="$HOME/.agents/skills"
DST="$HOME/.claude/skills"
mkdir -p "$DST"

# Remove broken symlinks in DST
for link in "$DST"/* "$DST"/.[!.]*; do
  [ -L "$link" ] || continue
  if [ ! -e "$link" ]; then
    echo "remove broken: $(basename "$link") -> $(readlink "$link")"
    rm "$link"
  fi
done

# Link each skill (a folder with SKILL.md)
for dir in "$SRC"/*/; do
  name="$(basename "$dir")"
  [ -f "$dir/SKILL.md" ] || continue
  target="../../.agents/skills/$name"
  link="$DST/$name"
  if [ -L "$link" ]; then
    [ "$(readlink "$link")" = "$target" ] && continue
    rm "$link"
  elif [ -e "$link" ]; then
    echo "skip (real folder exists, move it into $SRC first): $name" >&2
    continue
  fi
  ln -s "$target" "$link"
  echo "link: $name"
done
