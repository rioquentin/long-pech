"""Smaller copies of the hero photo, served with srcset (the site does not
resize images itself: `images.unoptimized` in next.config.js).

    py scripts/build-hero-images.py   (from apps/storefront)

Writes public/images/hero/<name>-<width>.webp next to the original. Widths
must match those in src/modules/home/components/hero/responsive-image.tsx.
"""
from pathlib import Path

from PIL import Image

QUALITY = 76
# Image -> widths to produce (the original stays as the largest).
SOURCES = {
    "vignes-rangs-automne.webp": (640, 960, 1280, 1600, 1920),
    "hirondelle-en-vol.webp": (96, 192, 384),
}

folder = Path(__file__).resolve().parent.parent / "public" / "images" / "hero"
for name, widths in SOURCES.items():
    source = Image.open(folder / name)
    for width in widths:
        height = round(width * source.height / source.width)
        target = folder / f"{Path(name).stem}-{width}.webp"
        source.resize((width, height), Image.LANCZOS).save(
            target, "WEBP", quality=QUALITY, method=6
        )
        print(target.name, target.stat().st_size // 1024, "KB")
