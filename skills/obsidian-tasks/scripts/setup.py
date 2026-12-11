#!/usr/bin/env -S uv run --quiet --script
# /// script
# requires-python = ">=3.9"
# dependencies = []
# ///
"""Install the obsidian-tasks skill on this machine (Windows, macOS, Linux).

    uv run scripts/setup.py --list-vaults            # show Obsidian vaults found here, change nothing
    uv run scripts/setup.py --vault PATH [options]   # install + initialise

Dependencies are managed by uv: `otask` declares them inline (PEP 723) and is pinned by
`otask.lock`, so uv builds an isolated environment (and fetches Python if needed).
Steps: check uv, prepare otask's environment, put an `otask` command on PATH,
create the task folder in the vault, enable the kanban CSS, run a health check.
Safe to re-run: it never deletes tasks and keeps existing config unless overridden.
"""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OTASK = HERE / "otask"
IS_WIN = os.name == "nt"
UV_INSTALL = {
    "win32": 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"   (or: winget install astral-sh.uv)',
    "darwin": "brew install uv   (or: curl -LsSf https://astral.sh/uv/install.sh | sh)",
    "linux": "curl -LsSf https://astral.sh/uv/install.sh | sh   (or your package manager / pipx install uv)",
}


def step(msg: str):
    print(f"\n== {msg}", flush=True)


def fail(msg: str):
    print(f"setup: {msg}", file=sys.stderr)
    sys.exit(1)


def find_uv() -> str:
    uv = os.environ.get("UV") or shutil.which("uv")   # `uv run` exports UV=<its own path>
    if not uv:
        plat = "win32" if IS_WIN else ("darwin" if sys.platform == "darwin" else "linux")
        fail("uv is not installed. Install it, open a new terminal, then re-run:\n  " + UV_INSTALL[plat]
             + "\n  docs: https://docs.astral.sh/uv/getting-started/installation/")
    return str(Path(uv).resolve())


def run_otask(uv: str, *args: str) -> int:
    return subprocess.call([uv, "run", "--quiet", "--script", str(OTASK), *args])


def install_command(uv: str, bin_dir: Path, force: bool, add_to_path: bool):
    bin_dir.mkdir(parents=True, exist_ok=True)
    if IS_WIN:
        # cmd.exe / PowerShell use otask.cmd; Git Bash (used by Claude Code on Windows) uses the sh shim
        cmd = bin_dir / "otask.cmd"
        cmd.write_text(f'@echo off\r\n"{uv}" run --quiet --script "{OTASK}" %*\r\n', encoding="utf-8")
        sh = bin_dir / "otask"
        sh.write_text(f'#!/bin/sh\nexec "{Path(uv).as_posix()}" run --quiet --script "{OTASK.as_posix()}" "$@"\n',
                      encoding="utf-8", newline="\n")
        print(f"wrote {cmd}\nwrote {sh}")
    else:
        OTASK.chmod(0o755)   # shebang: #!/usr/bin/env -S uv run --quiet --script
        link = bin_dir / "otask"
        if link.is_symlink() and Path(os.readlink(link)) == OTASK:
            print(f"already linked: {link}")
        elif (link.exists() or link.is_symlink()) and not force:
            print(f"⚠ {link} exists and is not this skill's script; leaving it (use --force-link to replace).\n"
                  f"  You can always run: uv run --script {OTASK} ...")
        else:
            if link.exists() or link.is_symlink():
                link.unlink()
            link.symlink_to(OTASK)
            print(f"linked {link} → {OTASK}")
    on_path = any(Path(p).expanduser().resolve() == bin_dir.resolve()
                  for p in os.environ.get("PATH", "").split(os.pathsep) if p)
    if on_path:
        return
    if IS_WIN and add_to_path:
        ps = ("$p=[Environment]::GetEnvironmentVariable('Path','User'); "
              f"if (-not ($p -split ';' -contains '{bin_dir}')) "
              f"{{ [Environment]::SetEnvironmentVariable('Path', ($p.TrimEnd(';') + ';{bin_dir}'), 'User') }}")
        subprocess.call(["powershell", "-NoProfile", "-Command", ps])
        print(f"added {bin_dir} to your user PATH (open a new terminal to pick it up)")
    elif IS_WIN:
        print(f"⚠ {bin_dir} is not on PATH. Re-run with --add-to-path, or add it in\n"
              f"  Settings → System → About → Advanced system settings → Environment Variables → Path")
    else:
        profile = "~/.zshrc" if os.environ.get("SHELL", "").endswith("zsh") else "~/.bashrc"
        print(f"⚠ {bin_dir} is not on PATH. Add this line to {profile}:\n"
              f'    export PATH="{bin_dir}:$PATH"')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--vault", help="Obsidian vault folder (auto-detected when there is exactly one)")
    ap.add_argument("--root", help='folder inside the vault (default "Agent Tasks")')
    ap.add_argument("--agent", help="default agent name for CLI calls on this machine (default claude)")
    ap.add_argument("--user", help="your name, used for changes you make in Obsidian")
    ap.add_argument("--bin", default=str(Path.home() / ".local" / "bin"),
                    help="where to put the otask command (default ~/.local/bin)")
    ap.add_argument("--force-link", action="store_true", help="replace an existing otask command that is not ours")
    ap.add_argument("--add-to-path", action="store_true", help="Windows: append --bin to the user PATH")
    ap.add_argument("--list-vaults", action="store_true", help="only list vaults, change nothing")
    a = ap.parse_args()

    step("1/5 uv")
    uv = find_uv()
    print(subprocess.run([uv, "--version"], capture_output=True, text=True).stdout.strip(), f"({uv})")

    step("2/5 otask environment (Python + PyYAML via uv, pinned by otask.lock)")
    warm = subprocess.run([uv, "run", "--quiet", "--script", str(OTASK), "--help"],
                          stdout=subprocess.DEVNULL)
    if warm.returncode != 0:
        fail("uv could not prepare otask's environment (offline? see the error above)")
    print("ready")

    if a.list_vaults:
        step("Obsidian vaults on this machine")
        sys.exit(run_otask(uv, "vaults"))

    step("3/5 otask command")
    install_command(uv, Path(a.bin).expanduser(), a.force_link, a.add_to_path)

    step("4/5 Initialise the task folder in the vault")
    init = ["init"]
    for flag, val in (("--vault", a.vault), ("--root", a.root), ("--agent-default", a.agent), ("--user", a.user)):
        if val:
            init += [flag, val]
    if run_otask(uv, *init) != 0:
        sys.exit(1)

    step("5/5 Check")
    run_otask(uv, "env")
    print(f"""
Done. Next steps:
  • Open the vault in Obsidian → "<root>/Dashboard".
  • Create a project:  otask project add KEY "Name" -d "description" --repo <path-to-repo>
  • Inside that repo:  otask project link KEY
  • Other agents (Codex, …) use the same CLI with OTASK_AGENT=<name> or --as <name>.
  • If `otask` is not found yet: uv run --script "{OTASK}" <command>
  Guide: {HERE.parent / 'README.md'}""")


if __name__ == "__main__":
    main()
