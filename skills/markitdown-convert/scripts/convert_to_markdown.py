#!/usr/bin/env python3
"""Batch-convert files to Markdown by orchestrating the MarkItDown CLI."""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Conversion:
    source: Path
    destination: Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Convert files or directories to Markdown with the markitdown CLI."
    )
    parser.add_argument("inputs", nargs="+", type=Path, help="Files or directories to convert")
    parser.add_argument("--output-dir", required=True, type=Path, help="Destination directory")
    parser.add_argument("--recursive", action="store_true", help="Recurse into input directories")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing Markdown files")
    parser.add_argument("--use-plugins", action="store_true", help="Enable installed MarkItDown plugins")
    parser.add_argument(
        "--markitdown-command",
        default="markitdown",
        help="MarkItDown executable name or path (default: markitdown)",
    )
    return parser.parse_args()


def is_relative_to(path: Path, parent: Path) -> bool:
    try:
        path.relative_to(parent)
        return True
    except ValueError:
        return False


def collect_files(source: Path, recursive: bool, output_dir: Path) -> list[Path]:
    if source.is_file():
        return [source]
    if not source.is_dir():
        raise ValueError(f"input does not exist or is not a file or directory: {source}")
    pattern = "**/*" if recursive else "*"
    return sorted(
        path
        for path in source.glob(pattern)
        if path.is_file() and not is_relative_to(path, output_dir)
    )


def destination_for(source: Path, input_root: Path, output_dir: Path) -> Path:
    if input_root.is_file():
        return output_dir / f"{source.stem}.md"
    return output_dir / source.relative_to(input_root).with_suffix(".md")


def plan_conversions(inputs: list[Path], output_dir: Path, recursive: bool) -> list[Conversion]:
    conversions: list[Conversion] = []
    destinations: dict[Path, Path] = {}
    for input_path in inputs:
        source_root = input_path.expanduser().resolve()
        for source in collect_files(source_root, recursive, output_dir):
            destination = destination_for(source, source_root, output_dir)
            if source == destination:
                raise ValueError(f"source and output paths are identical: {source}")
            previous = destinations.get(destination)
            if previous is not None:
                raise ValueError(
                    f"output collision: {previous} and {source} both map to {destination}"
                )
            destinations[destination] = source
            conversions.append(Conversion(source=source, destination=destination))
    return conversions


def convert_file(
    conversion: Conversion, command: str, overwrite: bool, use_plugins: bool
) -> tuple[bool, str]:
    destination = conversion.destination
    if destination.exists() and not overwrite:
        return False, f"skip existing output: {destination}"
    destination.parent.mkdir(parents=True, exist_ok=True)
    args = [command]
    if use_plugins:
        args.append("--use-plugins")
    args.extend([str(conversion.source), "-o", str(destination)])
    result = subprocess.run(args, check=False, capture_output=True, text=True)
    if result.returncode != 0:
        detail = result.stderr.strip() or result.stdout.strip() or "unknown error"
        return False, f"failed {conversion.source}: {detail}"
    return True, f"converted {conversion.source} -> {destination}"


def main() -> int:
    args = parse_args()
    command = shutil.which(args.markitdown_command)
    if command is None:
        print(f"error: MarkItDown CLI not found: {args.markitdown_command}", file=sys.stderr)
        return 2
    output_dir = args.output_dir.expanduser().resolve()
    try:
        conversions = plan_conversions(args.inputs, output_dir, args.recursive)
    except ValueError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    if not conversions:
        print("error: no input files found", file=sys.stderr)
        return 2
    failures = 0
    for conversion in conversions:
        success, message = convert_file(
            conversion, command, args.overwrite, args.use_plugins
        )
        print(message, file=sys.stdout if success else sys.stderr)
        if not success:
            failures += 1
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
