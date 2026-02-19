#!/usr/bin/env python3
"""Generate Chrome extension PNG icons from an SVG source."""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

DEFAULT_SIZES = [16, 48, 128]


def resolve_path(root: Path, value: str) -> Path:
    path = Path(value)
    return path if path.is_absolute() else root / path


def parse_sizes(raw: str) -> list[int]:
    values: list[int] = []
    for item in raw.split(","):
        item = item.strip()
        if not item:
            continue
        try:
            number = int(item)
        except ValueError as exc:
            raise ValueError(f"Invalid size '{item}'") from exc
        if number <= 0:
            raise ValueError(f"Size must be positive: {number}")
        values.append(number)

    if not values:
        raise ValueError("At least one icon size is required")

    return values


def detect_renderer(requested: str) -> str:
    if requested != "auto":
        if shutil.which(requested):
            return requested
        raise RuntimeError(f"Requested renderer '{requested}' is not available")

    for candidate in ("rsvg-convert", "inkscape"):
        if shutil.which(candidate):
            return candidate

    raise RuntimeError(
        "No SVG renderer found. Install 'rsvg-convert' (recommended) or 'inkscape'."
    )


def render_with_rsvg(source: Path, output: Path, size: int) -> None:
    cmd = [
        "rsvg-convert",
        "-w",
        str(size),
        "-h",
        str(size),
        str(source),
        "-o",
        str(output),
    ]
    subprocess.run(cmd, check=True)


def render_with_inkscape(source: Path, output: Path, size: int) -> None:
    cmd = [
        "inkscape",
        str(source),
        "--export-type=png",
        "--export-filename",
        str(output),
        "-w",
        str(size),
        "-h",
        str(size),
    ]
    subprocess.run(cmd, check=True)


def generate_icons(source: Path, out_dir: Path, sizes: list[int], renderer: str) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)

    for size in sizes:
        output = out_dir / f"icon{size}.png"
        if renderer == "rsvg-convert":
            render_with_rsvg(source, output, size)
        elif renderer == "inkscape":
            render_with_inkscape(source, output, size)
        else:
            raise RuntimeError(f"Unsupported renderer: {renderer}")
        print(f"Generated {output}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate extension icons from SVG source (16, 48, 128)."
    )
    parser.add_argument(
        "--source",
        default="icons/source.svg",
        help="Source SVG path (default: icons/source.svg)",
    )
    parser.add_argument(
        "--out-dir",
        default="icons",
        help="Output directory for PNG icons (default: icons)",
    )
    parser.add_argument(
        "--sizes",
        default=",".join(str(size) for size in DEFAULT_SIZES),
        help="Comma-separated icon sizes (default: 16,48,128)",
    )
    parser.add_argument(
        "--renderer",
        default="auto",
        choices=["auto", "rsvg-convert", "inkscape"],
        help="Renderer command to use (default: auto)",
    )

    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    source = resolve_path(root, args.source)
    out_dir = resolve_path(root, args.out_dir)

    if not source.exists():
        print(f"Source SVG not found: {source}", file=sys.stderr)
        return 1

    try:
        sizes = parse_sizes(args.sizes)
        renderer = detect_renderer(args.renderer)
        print(f"Using renderer: {renderer}")
        generate_icons(source, out_dir, sizes, renderer)
    except (ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
