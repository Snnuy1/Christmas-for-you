"""
build_environment.py — Modular Raised Cobblestone Slabs, Curbs & Plaza Discs
for Phase 4 & Phase 5 (subtle 0.01m - 0.03m stone height relief for crisp grazing lamplight!).

Exports into assets/models/shared/, phase4/, phase5/:
  - cobble_tile_slab.glb  (2.0m x 2.0m modular raised cobblestone block for instancing roads!)
  - p4_plaza_center.glb   (Phase 4 Town Square sculpted raised cobblestone plaza)
  - p4_plaza_gate.glb     (Phase 4 Northern Christmas Gate stone apron)
  - p5_garden_plaza.glb   (Phase 5 Quiet Christmas Garden stepped circular stone terrace)
  - p5_stepping_stone.glb (Phase 5 raised snow-edged stepping stone for instancing paths)
"""

import os
import math
import random
import bpy

from common_utils import (
    PX, MODELS_DIR, PREVIEWS_DIR,
    reset_scene, get_shared_materials,
    PixelMeshBuilder, normalize_and_export_glb, render_props_contact_sheet,
)


def build_cobble_tile_slab():
    """2.0m x 2.0m modular cobblestone road slab with subtle 0.012m-0.028m individual stone height relief!"""
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Cobble_Tile_Slab", list(M.values()))
    # Dark mortar bed at z = 0..0.04m
    b.add_box(-1.0, -1.0, 0.0, 1.0, 1.0, 0.04, M["stone_dark"])
    rng = random.Random(108)
    rows = 4
    cols = 4
    cw = 2.0 / cols
    cd = 2.0 / rows
    stone_mats = [M["cobble"], M["stone_base"], M["stone_light"], M["cobble"]]
    for r in range(rows):
        off = 0.22 if r % 2 == 1 else 0.0
        for c in range(cols):
            cx = -1.0 + (c + 0.5) * cw + off
            if cx > 0.92:
                cx -= 2.0
            cy = -1.0 + (r + 0.5) * cd
            sw = cw - 0.06
            sd = cd - 0.06
            # Subtle 0.012m-0.028m vertical height relief so lamplight catches individual cobbles!
            sh = 0.056 + rng.uniform(0.0, 0.024)
            sm = stone_mats[(r * 5 + c * 3) % len(stone_mats)]
            x0 = max(-0.98, cx - sw * 0.5)
            x1 = min(0.98, cx + sw * 0.5)
            b.add_box(x0, cy - sd * 0.5, 0.03, x1, cy + sd * 0.5, sh, sm)

    out = os.path.join(MODELS_DIR, "shared", "cobble_tile_slab.glb")
    normalize_and_export_glb([b.build_object()], out, center_xy=True, ground_z=True)
    return out


def _build_circular_plaza(name, out_path, rx, ry, step_h=0.14, seed=200):
    """Sculpted stepped circular/elliptical cobblestone plaza with raised stone curb blocks!"""
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder(name, list(M.values()))
    rng = random.Random(seed)

    # Outer snow-bank rim ring
    n_curb = 28
    for i in range(n_curb):
        ang = (2.0 * math.pi * i) / n_curb
        cx = math.cos(ang) * (rx + 0.14)
        cy = math.sin(ang) * (ry + 0.14)
        yaw = math.degrees(ang)
        curb_h = step_h + 0.03 + rng.uniform(0.0, 0.025)
        b.add_rot_box(cx, cy, curb_h * 0.5, 0.42, (2 * math.pi * max(rx, ry) / n_curb) * 0.96, curb_h, (0, 0, yaw), M["stone_light"])
        if i % 3 == 0:
            b.add_rot_box(cx * 1.03, cy * 1.03, curb_h + 0.04, 0.34, 0.62, 0.08, (0, 0, yaw), M["snow_bright"])

    # Main solid stepped stone base slab
    b.add_cylinder_blocky(0, 0, 0.0, step_h, max(rx, ry), max(rx, ry), 24, M["stone_dark"])
    # Concentric rings of individually raised cobble pavers (+0.015m..+0.032m)!
    rings = [
        (0.0, 1, 1.35),
        (rx * 0.34, 10, 0.95),
        (rx * 0.62, 16, 0.92),
        (rx * 0.86, 22, 0.85),
    ]
    mats = [M["cobble"], M["stone_base"], M["stone_light"]]
    for r_idx, (rad, count, sz) in enumerate(rings):
        if count == 1:
            b.add_cylinder_blocky(0, 0, step_h - 0.01, step_h + 0.026, sz, sz, 8, M["stone_light"])
            continue
        for k in range(count):
            ang = (2.0 * math.pi * k) / count + r_idx * 0.2
            px = math.cos(ang) * rad
            py = math.sin(ang) * rad * (ry / max(0.01, rx))
            h_var = 0.015 + rng.uniform(0.0, 0.022)
            b.add_rot_box(px, py, step_h + h_var * 0.5, sz, sz * 0.78, h_var + 0.02, (0, 0, math.degrees(ang)), mats[(k + r_idx) % len(mats)])

    normalize_and_export_glb([b.build_object()], out_path, center_xy=True, ground_z=True)
    return out_path


def build_p5_stepping_stone():
    """Chunky snow-rimmed stepping stone paver for Phase 5 Quiet Christmas Garden walkways."""
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("P5_Stepping_Stone", list(M.values()))
    b.add_box(-0.62, -0.46, 0.0, 0.62, 0.46, 0.07, M["stone_dark"])
    b.add_box(-0.54, -0.38, 0.06, 0.54, 0.38, 0.11, M["stone_light"])
    b.add_box(-0.60, 0.24, 0.07, -0.18, 0.44, 0.13, M["snow_bright"])
    b.add_box(0.24, -0.44, 0.07, 0.58, -0.22, 0.12, M["snow"])
    out = os.path.join(MODELS_DIR, "phase5", "p5_stepping_stone.glb")
    normalize_and_export_glb([b.build_object()], out, center_xy=True, ground_z=True)
    return out


def build_all_environment():
    print("\n=== BUILDING MODULAR ENVIRONMENT SLABS & PLAZAS ===")
    p1 = build_cobble_tile_slab()
    p2 = _build_circular_plaza("P4_Plaza_Center", os.path.join(MODELS_DIR, "phase4", "p4_plaza_center.glb"), 5.8, 5.8, step_h=0.14, seed=201)
    p3 = _build_circular_plaza("P4_Plaza_Gate", os.path.join(MODELS_DIR, "phase4", "p4_plaza_gate.glb"), 4.6, 4.6, step_h=0.14, seed=202)
    p4 = _build_circular_plaza("P5_Garden_Plaza", os.path.join(MODELS_DIR, "phase5", "p5_garden_plaza.glb"), 5.4, 5.4, step_h=0.16, seed=203)
    p5 = build_p5_stepping_stone()
    render_props_contact_sheet([p1, p5, p3], os.path.join(PREVIEWS_DIR, "env_sheet_plazas_slabs.png"), cols=3)


if __name__ == "__main__":
    build_all_environment()
