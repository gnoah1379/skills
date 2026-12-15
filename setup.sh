#!/usr/bin/env bash
# Link shared global instructions and set up Claude skills.
set -euo pipefail

repo_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
instructions="$repo_dir/AGENTS.md"
[[ -f "$instructions" && -r "$instructions" ]] || {
  echo "Cannot read global instructions: $instructions" >&2
  exit 1
}

link_instructions() {
  local config_dir="$1" relative_path="$2"
  [[ -d "$config_dir" ]] || return 0

  local destination="$config_dir/$relative_path"
  if [[ -L "$destination" && "$(readlink -- "$destination")" == "$instructions" ]]; then
    return 0
  fi
  if [[ "${destination%/*}" -ef "$repo_dir" && "${destination##*/}" == AGENTS.md ]]; then
    return 0
  fi

  mkdir -p -- "${destination%/*}"
  if [[ -e "$destination" || -L "$destination" ]]; then
    if [[ ! -L "$destination" && ! -f "$destination" ]]; then
      echo "Expected a file or symlink: $destination" >&2
      return 1
    fi
    local backup_dir
    backup_dir="$(mktemp -d -- "${destination%/*}/.agents-backup.XXXXXXXX")"
    cp -pP -- "$destination" "$backup_dir/"
    echo "backed up: $destination -> $backup_dir/${destination##*/}"
  fi

  ln -sfnT -- "$instructions" "$destination"
  echo "linked: $destination -> $instructions"
}

link_with_override() {
  local config_dir="$1" subdir="${2:-}"
  local override_path="${subdir}AGENTS.override.md"
  link_instructions "$config_dir" "${subdir}AGENTS.md"
  if [[ -e "$config_dir/$override_path" || -L "$config_dir/$override_path" ]]; then
    link_instructions "$config_dir" "$override_path"
  fi
}

link_with_override "${CODEX_HOME:-$HOME/.codex}"
link_instructions "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" CLAUDE.md
link_instructions "$HOME/.opencode" AGENTS.md
link_instructions "${OPENCODE_CONFIG_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/opencode}" AGENTS.md
if [[ -n "${PI_CODING_AGENT_DIR:-}" ]]; then
  link_with_override "$PI_CODING_AGENT_DIR"
else
  link_with_override "$HOME/.pi" agent/
fi
link_instructions "$HOME/.gemini" GEMINI.md
link_instructions "$HOME/.grok" AGENTS.md
link_instructions "$HOME/.kiro" steering/AGENTS.md
link_instructions "${COPILOT_HOME:-$HOME/.copilot}" copilot-instructions.md

# Preserve the Claude skills migration when Claude's directory exists.
[[ -d "$HOME/.claude" ]] || exit 0
SRC="$HOME/.agents/skills"
DST="$HOME/.claude/skills"
TARGET="../.agents/skills"

if [ -L "$DST" ]; then
  [ "$(readlink "$DST")" = "$TARGET" ] && exit 0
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

ln -s "$TARGET" "$DST"
echo "linked: $DST -> $TARGET"
