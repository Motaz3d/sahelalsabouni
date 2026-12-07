#!/usr/bin/env python3
"""Optimize raw WhatsApp photos into lightweight WebP assets.

Reads:  web/Work/*.jpeg   -> assets/img/work/work-NN.webp   (+ -thumb.webp)
        web/Action/*.jpeg -> assets/img/action/action-NN.webp (+ -thumb.webp)

Rules:
  * never upscale — a photo is only resized when its long edge exceeds the limit
  * full size: long edge <= 1400px, WebP quality 78 (used by the lightbox)
  * thumbnail: long edge <= 700px, WebP quality 72 (used by the grid)
  * all metadata (EXIF/GPS) is stripped by cwebp

Requires cwebp (`brew install webp`).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FULL_EDGE = 1400
THUMB_EDGE = 700
FULL_QUALITY = 78
THUMB_QUALITY = 72

JOBS = [
    ("web/Work", "assets/img/work", "work"),
    ("web/Action", "assets/img/action", "action"),
]


def dimensions(path: Path) -> tuple[int, int]:
    out = subprocess.run(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)],
        check=True, capture_output=True, text=True,
    ).stdout
    width = height = 0
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("pixelWidth:"):
            width = int(line.split(":")[1])
        elif line.startswith("pixelHeight:"):
            height = int(line.split(":")[1])
    return width, height


def encode(src: Path, dst: Path, max_edge: int, quality: int) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    width, height = dimensions(src)
    cmd = ["cwebp", "-quiet", "-metadata", "none", "-q", str(quality)]
    if max(width, height) > max_edge:
        if width >= height:
            cmd += ["-resize", str(max_edge), "0"]
        else:
            cmd += ["-resize", "0", str(max_edge)]
    cmd += [str(src), "-o", str(dst)]
    subprocess.run(cmd, check=True)


def main() -> int:
    if shutil.which("cwebp") is None:
        print("error: cwebp not found — run: brew install webp", file=sys.stderr)
        return 1

    manifest = {}
    for src_dir, dst_dir, prefix in JOBS:
        source = ROOT / src_dir
        files = sorted(source.glob("*.jpeg"), key=lambda p: p.stat().st_mtime) if source.is_dir() else []
        if not files:
            print(f"skip: no images in {src_dir}", file=sys.stderr)
            continue

        # drop stale outputs for this group before regenerating
        for stale in (ROOT / dst_dir).glob("*.*"):
            stale.unlink()

        entries = []
        for index, src in enumerate(files, start=1):
            stem = f"{prefix}-{index:02d}"
            full = ROOT / dst_dir / f"{stem}.webp"
            thumb = ROOT / dst_dir / f"{stem}-thumb.webp"
            encode(src, full, FULL_EDGE, FULL_QUALITY)
            encode(src, thumb, THUMB_EDGE, THUMB_QUALITY)
            entries.append({
                "index": index,
                "full": f"{dst_dir}/{stem}.webp",
                "thumb": f"{dst_dir}/{stem}-thumb.webp",
                "source": f"{src_dir}/{src.name}",
                "bytes": full.stat().st_size + thumb.stat().st_size,
            })
        manifest[prefix] = entries

    print(json.dumps(manifest, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
