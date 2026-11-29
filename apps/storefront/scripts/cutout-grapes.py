"""Cut the grape bunches out of the ampelography plates (Viala & Vermorel,
"Ampélographie", 1901-1910, lithographs by Jules Troncy, public domain; see
public/images/grapes/CREDITS.md).

Background = paper-coloured region connected to the border (on a blurred colour
distance). The largest remaining component is the cane, leaf and bunch; the
plate's lettering (title, signature, header) is separate and dropped. Paper
enclosed between leaf and bunch stays transparent. Edges get a soft alpha ramp
and the paper colour is removed from semi-transparent pixels (no light halo).

Usage: py scripts/cutout-grapes.py <plates-dir> <out-dir>
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

WORK_WIDTH = 1100
OUT_WIDTH = 720

# Source file -> (output name, crop as fractions left, top, right, bottom,
# width of a darker paper strip along the left edge to clean, as a fraction).
# The crop leaves out the scan's page margins and the plate's header. Where the
# leaf reaches the page edge (Duras), the strip cannot be cropped away without
# cutting the leaf: its paper-coloured pixels are painted out instead.
PLATES = {
    "Braucol_Fer_servadou.jpg": ("braucol", (0, 0, 1, 1), 0),
    "Duras_-_Amp%C3%A9lographie.jpg": ("duras", (0.012, 0.06, 0.97, 0.97), 0.05),
    "Mauzac_Viala_et_Vermorel.jpg": ("mauzac", (0, 0, 1, 1), 0),
    "Len_de_lel_Viala_et_Vermorel.jpg": ("loin-de-l-oeil", (0.2, 0.05, 0.97, 0.9), 0),
}


def paper_colour(rgb: np.ndarray) -> np.ndarray:
    border = np.concatenate(
        [rgb[:24].reshape(-1, 3), rgb[-24:].reshape(-1, 3), rgb[:, :24].reshape(-1, 3), rgb[:, -24:].reshape(-1, 3)]
    )
    return np.median(border, axis=0)


def clean_left_strip(rgb: np.ndarray, width: float) -> np.ndarray:
    """Paints the page-edge paper strip with the plate's paper colour, keeping
    the leaf (green or rust, far from the strip's beige)."""
    band = max(1, round(rgb.shape[1] * width))
    strip = np.median(rgb[:, : max(1, band // 4)].reshape(-1, 3), axis=0)
    paper = np.median(rgb[:, band : band * 3].reshape(-1, 3), axis=0)
    region = rgb[:, :band]
    beige = np.sqrt(((region - strip) ** 2).sum(-1)) < 38
    beige |= np.sqrt(((region - paper) ** 2).sum(-1)) < 38
    region[beige] = paper
    return rgb


def cutout(rgb: np.ndarray) -> np.ndarray:
    paper = paper_colour(rgb)
    dist = np.sqrt(((rgb - paper) ** 2).sum(-1))
    smooth = ndimage.gaussian_filter(dist, 1.5)

    subject = smooth > 26
    labels, count = ndimage.label(subject)
    sizes = ndimage.sum(subject, labels, range(1, count + 1))
    keep = labels == (int(np.argmax(sizes)) + 1)
    # Fill specks (grape highlights) but keep real gaps between leaf and bunch.
    holes = ndimage.binary_fill_holes(keep) & ~keep
    hole_labels, hole_count = ndimage.label(holes)
    if hole_count:
        hole_sizes = ndimage.sum(holes, hole_labels, range(1, hole_count + 1))
        keep |= np.isin(hole_labels, np.nonzero(hole_sizes < 400)[0] + 1)

    # Soft edge on the raw distance, in a thin band at the border.
    band = keep & ~ndimage.binary_erosion(keep, iterations=2)
    alpha = keep.astype(float)
    alpha[band] = np.clip((dist[band] - 12) / 40, 0, 1)

    a = alpha[..., None]
    colour = np.where(a > 0.02, (rgb - (1 - a) * paper) / np.maximum(a, 0.02), 0)
    return np.dstack([np.clip(colour, 0, 255), alpha * 255]).astype(np.uint8)


def trim_and_resize(rgba: np.ndarray, width: int, pad: int = 4) -> Image.Image:
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    rgba = rgba[max(0, ys.min() - pad) : ys.max() + pad, max(0, xs.min() - pad) : xs.max() + pad]
    a = rgba[..., 3:4].astype(float) / 255
    premult = np.dstack([rgba[..., :3] * a, a * 255]).astype(np.uint8)
    img = Image.fromarray(premult, "RGBA")
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    arr = np.asarray(img).astype(float)
    alpha = arr[..., 3:4] / 255
    rgb = np.where(alpha > 0.01, arr[..., :3] / np.maximum(alpha, 0.01), 0)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), arr[..., 3]]).astype(np.uint8), "RGBA")


for source, (name, (left, top, right, bottom), strip) in PLATES.items():
    img = Image.open(SRC / source).convert("RGB")
    w, h = img.size
    img = img.crop((round(left * w), round(top * h), round(right * w), round(bottom * h)))
    img = img.resize((WORK_WIDTH, round(img.height * WORK_WIDTH / img.width)), Image.LANCZOS)
    rgb = np.asarray(img).astype(float).copy()
    if strip:
        rgb = clean_left_strip(rgb, strip)
    trim_and_resize(cutout(rgb), OUT_WIDTH).save(OUT / f"{name}.webp", "WEBP", quality=86, method=6)
    print(name)
