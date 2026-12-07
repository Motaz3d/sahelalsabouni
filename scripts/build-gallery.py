#!/usr/bin/env python3
"""Generate the photo gallery markup and inject it into the HTML pages.

Scans assets/img/<group>/ for full-size WebP images (any *.webp that is not a
*-thumb.webp), reads the matching thumbnail dimensions, and rewrites the block
between the markers:

    <!-- gallery:<group>:start -->
    <!-- gallery:<group>:end -->

in every page listed in PAGES. Re-run it whenever photos are added or removed:

    python3 scripts/build-images.py   # 1. optimize new photos to WebP
    python3 scripts/build-gallery.py  # 2. rebuild the gallery markup
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

PAGES = {
    "index.html": {
        "base": "/",
        "alts": {
            "work": "Artwork by visual artist Sahel Alsabouni number {n}",
            "action": "Activity photo of Sahel Alsabouni number {n}",
        },
    },
    "ar/index.html": {
        "base": "/",
        "alts": {
            "work": "عمل فني للفنان التشكيلي سهل الصابوني رقم {n}",
            "action": "نشاط للفنان سهل الصابوني رقم {n}",
        },
    },
}

GROUPS = ["work", "action"]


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


def figures(group: str, base: str, alt_template: str) -> str:
    folder = ROOT / "assets" / "img" / group
    full_images = sorted(
        (p for p in folder.glob("*.webp") if not p.name.endswith("-thumb.webp")),
        key=lambda p: p.name,
    )
    lines = []
    for index, full in enumerate(full_images, start=1):
        thumb = full.with_name(full.stem + "-thumb.webp")
        if not thumb.exists():
            thumb = full
        width, height = dimensions(thumb)
        rel_full = f"assets/img/{group}/{full.name}"
        rel_thumb = f"assets/img/{group}/{thumb.name}"
        alt = alt_template.format(n=index)
        lines.append(
            f'        <figure class="shot">\n'
            f'          <a class="shot-link" href="{base}{rel_full}" data-lightbox data-group="{group}" data-index="{index}">\n'
            f'            <img src="{base}{rel_thumb}" alt="{alt}" width="{width}" height="{height}" loading="lazy" decoding="async">\n'
            f'          </a>\n'
            f'        </figure>'
        )
    return "\n".join(lines)


def main() -> int:
    for page, config in PAGES.items():
        path = ROOT / page
        text = path.read_text(encoding="utf-8")
        original = text
        for group in GROUPS:
            start = f"<!-- gallery:{group}:start -->"
            end = f"<!-- gallery:{group}:end -->"
            if start not in text or end not in text:
                print(f"skip: markers for '{group}' missing in {page}")
                continue
            head, rest = text.split(start, 1)
            _, tail = rest.split(end, 1)
            block = figures(group, config["base"], config["alts"][group])
            text = f"{head}{start}\n{block}\n        {end}{tail}"
        if text != original:
            path.write_text(text, encoding="utf-8")
            print(f"updated {page}")
        else:
            print(f"unchanged {page}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
