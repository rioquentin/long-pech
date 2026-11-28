"""Cut two swallows out of Nicolas Robert's plate (Vélins du Muséum national
d'histoire naturelle, scan under CC BY-SA 4.0, see public/images/hero/CREDITS.md).

Background = connected region of paper-coloured pixels reached from the crop
border (on a blurred colour distance, so feather texture never leaks). The
largest remaining component is the bird. Edges get a soft alpha ramp and the
paper colour is removed from semi-transparent pixels (no light halo).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)


def paper_colour(rgb: np.ndarray) -> np.ndarray:
    border = np.concatenate(
        [rgb[:30].reshape(-1, 3), rgb[-30:].reshape(-1, 3), rgb[:, :30].reshape(-1, 3), rgb[:, -30:].reshape(-1, 3)]
    )
    return np.median(border, axis=0)


def cutout(rgb: np.ndarray, threshold: float, blur: float, ramp: tuple[float, float], halo: float, keep_extra=None, max_hole: int = 3000, dark_edges: bool = False, light_threshold: float = 185) -> np.ndarray:
    paper = paper_colour(rgb)
    dist = np.sqrt(((rgb - paper) ** 2).sum(-1))
    smooth = ndimage.gaussian_filter(dist, blur)

    candidate = smooth < threshold
    labels, _ = ndimage.label(candidate)
    border_labels = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    background = np.isin(labels, border_labels[border_labels > 0])
    # Grow the background into raw near-paper pixels connected to it: removes
    # the light halo the blur leaves around dark edges.
    near_paper = dist < halo
    grown, _ = ndimage.label(near_paper | background)
    touching = np.unique(grown[background])
    background |= np.isin(grown, touching[touching > 0]) & near_paper

    foreground = ~background
    if keep_extra is not None:
        foreground &= keep_extra
    fg_labels, count = ndimage.label(foreground)
    sizes = ndimage.sum(foreground, fg_labels, range(1, count + 1))
    bird = fg_labels == (int(np.argmax(sizes)) + 1)
    # Fill only small holes (light feather highlights), not paper enclosed
    # between the legs and the body.
    holes = ndimage.binary_fill_holes(bird) & ~bird
    hole_labels, hole_count = ndimage.label(holes)
    if hole_count:
        hole_sizes = ndimage.sum(holes, hole_labels, range(1, hole_count + 1))
        small = np.isin(hole_labels, np.nonzero(hole_sizes < max_hole)[0] + 1)
        bird |= small
    # Pull the edge in by a pixel: the outermost ring is mostly paper fibres.
    bird = ndimage.binary_erosion(bird, iterations=2)

    luminance = rgb @ np.array([0.299, 0.587, 0.114])
    paper_luminance = float(paper @ np.array([0.299, 0.587, 0.114]))
    large_light = np.zeros_like(bird)
    if dark_edges:
        # Small light patches inside the bird are paper caught between feathers:
        # drop them. Large ones are white plumage (belly, throat): keep them.
        light = bird & (luminance > light_threshold)
        light_labels, light_count = ndimage.label(light)
        if light_count:
            light_sizes = ndimage.sum(light, light_labels, range(1, light_count + 1))
            large = np.nonzero(light_sizes >= max_hole)[0] + 1
            large_light = np.isin(light_labels, large)
            # Only patches right at the contour are paper; the others are
            # specks of the white plumage itself.
            near_contour = ndimage.binary_dilation(~bird, iterations=12)
            bird &= ~(light & ~large_light & near_contour)
            # Protect the surroundings of the white plumage from the edge rule.
            large_light = ndimage.binary_dilation(large_light, iterations=8)

    # Soft edge: a ramp on the raw colour distance, only in a thin band at the border.
    band = bird & ~ndimage.binary_erosion(bird, iterations=3)
    low, high = ramp
    alpha = bird.astype(float)
    alpha[band] = np.clip((dist[band] - low) / (high - low), 0, 1)
    if dark_edges:
        # For dark plumage over light paper, light edge pixels are mostly paper:
        # derive their opacity from how dark they are.
        dark_band = band & ~large_light
        darkness = np.clip((paper_luminance - luminance) / (paper_luminance - 70), 0, 1)
        alpha[dark_band] = np.minimum(alpha[dark_band], darkness[dark_band])

    # Remove the paper colour from semi-transparent pixels.
    a = alpha[..., None]
    colour = np.where(a > 0.02, (rgb - (1 - a) * paper) / np.maximum(a, 0.02), 0)
    colour = np.clip(colour, 0, 255)
    return np.dstack([colour, alpha * 255]).astype(np.uint8)


def trim_and_resize(rgba: np.ndarray, width: int, pad: int = 6) -> Image.Image:
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    rgba = rgba[max(0, ys.min() - pad) : ys.max() + pad, max(0, xs.min() - pad) : xs.max() + pad]
    # Resize in premultiplied space to avoid dark or light fringes.
    a = rgba[..., 3:4].astype(float) / 255
    premult = np.dstack([rgba[..., :3] * a, a * 255]).astype(np.uint8)
    img = Image.fromarray(premult, "RGBA")
    height = round(img.height * width / img.width)
    img = img.resize((width, height), Image.LANCZOS)
    arr = np.asarray(img).astype(float)
    alpha = arr[..., 3:4] / 255
    rgb = np.where(alpha > 0.01, arr[..., :3] / np.maximum(alpha, 0.01), 0)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), arr[..., 3]]).astype(np.uint8), "RGBA")


# 1. Flying swallow, Nicolas Robert, Vélins du Muséum (plate 5, top).
robert = np.asarray(Image.open(SRC / "robert.jpg").convert("RGB")).astype(float)
crop = robert[900:3680, 1050:3750].copy()
paper = paper_colour(crop[:400, :400])
# Hide the neighbouring bird's head (bottom right) before cutting out.
crop[2650:, 2100:] = paper
flying = cutout(crop, threshold=2.5, blur=3, ramp=(5, 22), halo=10, dark_edges=True)
trim_and_resize(flying, 900).save(OUT / "hirondelle-en-vol.webp", "WEBP", quality=88, method=6)

# 2. Perched barn swallow, same plate (middle), without its branch.
crop = robert[3250:4900, 850:4150]
luminance = crop @ np.array([0.299, 0.587, 0.114])
red_minus_green = crop[..., 0] - crop[..., 1]
branch = (luminance > 108) & (red_minus_green < 20)
perched = cutout(crop, threshold=2.5, blur=2, ramp=(5, 22), halo=10, keep_extra=~branch, dark_edges=True, light_threshold=140)
trim_and_resize(perched, 900).save(OUT / "hirondelle-posee.webp", "WEBP", quality=88, method=6)

print("done")
