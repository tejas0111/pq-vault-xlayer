#!/usr/bin/env python3
"""Bakes the static film backdrop (ink, grid with radial falloff, corner glows, vignette, grain) into bg.png.
Keeping the backdrop as one static bitmap makes per-frame rendering far cheaper than re-rasterizing CSS masks/blends."""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1920, 1080
y, x = np.mgrid[0:H, 0:W].astype(np.float64)


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


img = np.zeros((H, W, 3), dtype=np.float64)
img[:] = (7.0, 9.0, 7.0)

# --- grid with radial falloff (mirrors the site: 72px cells, 3.8% bone lines) ---
d_grid = np.sqrt(((x - 0.55 * W) / (0.78 * W)) ** 2 + ((y - 0.45 * H) / (0.74 * H)) ** 2)
fade = np.clip((0.92 - d_grid) / (0.92 - 0.30), 0, 1)
fade = fade * fade * (3 - 2 * fade)
line = (((x - 36) % 72 == 0) | ((y - 36) % 72 == 0)).astype(np.float64)
ga = 0.038 * fade * line
img = img * (1 - ga[..., None]) + np.array([239.0, 233.0, 220.0]) * ga[..., None]

# --- lime glow, top right ---
dA = np.sqrt(((x - 1610.0) / 750.0) ** 2 + ((y - 30.0) / 550.0) ** 2)
aA = np.where(dA <= 0.46, 0.17 + (0.05 - 0.17) * (dA / 0.46), 0.05 * np.clip((0.72 - dA) / (0.72 - 0.46), 0, 1))
aA = np.clip(aA, 0, 1)
img = img * (1 - aA[..., None]) + np.array([214.0, 255.0, 63.0]) * aA[..., None]

# --- bone glow, bottom left ---
dB = np.sqrt(((x - 170.0) / 550.0) ** 2 + ((y - 830.0) / 450.0) ** 2)
aB = 0.07 * np.clip(1 - dB / 0.72, 0, 1)
img = img * (1 - aB[..., None]) + np.array([236.0, 229.0, 211.0]) * aB[..., None]

# --- vignette + top / bottom shade ---
d_v = np.sqrt(((x - 0.50 * W) / (0.78 * W)) ** 2 + ((y - 0.48 * H) / (0.74 * H)) ** 2)
a_v = 0.52 * np.clip((d_v - 0.46) / (1 - 0.46), 0, 1)
a_t = 0.22 * np.clip(1 - y / (0.14 * H), 0, 1)
a_b = 0.32 * np.clip((y - 0.86 * H) / (0.14 * H), 0, 1)
a_dark = np.clip(a_v + a_t + a_b, 0, 0.95)
img = img * (1 - a_dark[..., None])

# --- film grain (luma noise, sigma ~4.2 levels) ---
rng = np.random.default_rng(11)
grain = rng.normal(0, 4.2, (H, W))
grain = np.clip(grain, -14, 14)
img = img + grain[..., None]

img = np.clip(img, 0, 255).astype(np.uint8)
out = os.path.join(HERE, "bg.png")
Image.fromarray(img, "RGB").save(out, optimize=True)
print("wrote", out, os.path.getsize(out))
