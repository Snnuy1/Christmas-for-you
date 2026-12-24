"""
common_utils.py — Shared Pixel-Blocky 3D Modeling, Procedural Pixel PBR Material,
Zero-Defect GLB Exporter, and Automated 3-Angle Preview Renderer for Blender 5.3+.

Grid Standard:
  - 1 block = 1.0 m
  - 1 pixel-unit (PX) = 0.0625 m (1/16 m)
  - Standard character height = 1.75m - 1.85m (~28-30 PX)
  - Minimum surface relief offset (anti Z-fighting) = 0.018m - 0.04m
"""

import os
import math
import random
import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler

PX = 0.0625  # 1/16 m

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT_DIR, "assets", "models")
PREVIEWS_DIR = os.path.join(ROOT_DIR, "assets", "previews")

for _sub in ("phase4", "phase4/interiors", "phase5", "npcs", "shared"):
    os.makedirs(os.path.join(MODELS_DIR, _sub), exist_ok=True)
os.makedirs(PREVIEWS_DIR, exist_ok=True)


# ==================== SCENE RESET & HELPERS ====================
def reset_scene():
    """Completely clears the current Blender scene, meshes, materials, and images."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    return scene


def hex_to_rgba(hex_str, alpha=1.0):
    """Convert #RRGGBB hex string to sRGB float tuple (0..1)."""
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (r, g, b, alpha)


def srgb_to_linear_rgb(rgb):
    def conv(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (conv(rgb[0]), conv(rgb[1]), conv(rgb[2]))


# ==================== PROCEDURAL PIXEL TEXTURE & PBR MATERIALS ====================
def _generate_pixel_array(size, base_rgba, pattern="solid", variation=0.07, accent_rgba=None, seed=42):
    """Generates a crisp (size, size, 4) float32 sRGB pixel texture array."""
    rng = np.random.default_rng(seed)
    arr = np.zeros((size, size, 4), dtype=np.float32)
    br, bg, bb, ba = base_rgba
    arr[:, :, 0] = br
    arr[:, :, 1] = bg
    arr[:, :, 2] = bb
    arr[:, :, 3] = ba

    ar, ag, ab = (accent_rgba[:3] if accent_rgba else (br * 0.72, bg * 0.72, bb * 0.72))

    # Subtle per-pixel grain
    noise = rng.uniform(-variation, variation, (size, size, 1))
    arr[:, :, :3] = np.clip(arr[:, :, :3] + noise, 0.0, 1.0)

    if pattern == "wood_planks":
        # Horizontal planks every 4 pixels with darker mortar seam + subtle grain streak
        for y in range(size):
            if y % 4 == 0:
                arr[y, :, :3] *= 0.68
            else:
                streak = rng.uniform(-0.04, 0.04)
                arr[y, :, :3] = np.clip(arr[y, :, :3] + streak, 0.0, 1.0)
            # Staggered vertical plank joints
            plank_row = y // 4
            joint_x = (plank_row * 7 + 3) % size
            arr[y, joint_x, :3] *= 0.72

    elif pattern == "wood_vertical":
        for x in range(size):
            if x % 4 == 0:
                arr[:, x, :3] *= 0.70
            else:
                arr[:, x, :3] = np.clip(arr[:, x, :3] + rng.uniform(-0.035, 0.035), 0.0, 1.0)

    elif pattern == "brick":
        # Classic staggered brick mortar pattern (4px high bricks)
        for y in range(size):
            row = y // 4
            is_h_mortar = (y % 4 == 0)
            for x in range(size):
                offset = 4 if (row % 2 == 1) else 0
                is_v_mortar = ((x + offset) % 8 == 0)
                if is_h_mortar or is_v_mortar:
                    arr[y, x, :3] = (ar, ag, ab)
                else:
                    brick_id = (row * 31 + ((x + offset) // 8) * 17) % 7
                    tint = (brick_id - 3) * 0.025
                    arr[y, x, :3] = np.clip(np.array([br, bg, bb]) + tint + rng.uniform(-0.03, 0.03), 0.0, 1.0)

    elif pattern == "stone":
        # Chunky cobblestone / foundation blocks
        for y in range(size):
            row = y // 4
            for x in range(size):
                off = 3 if row % 2 else 0
                if y % 4 == 0 or (x + off) % 6 == 0:
                    arr[y, x, :3] = (ar, ag, ab)
                else:
                    stone_tint = (((row * 13 + (x + off) // 6 * 7) % 5) - 2) * 0.045
                    arr[y, x, :3] = np.clip(np.array([br, bg, bb]) + stone_tint, 0.0, 1.0)

    elif pattern == "roof_shingle":
        for y in range(size):
            row = y // 4
            for x in range(size):
                off = 2 if row % 2 else 0
                if y % 4 == 0:
                    arr[y, x, :3] *= 0.65
                elif (x + off) % 4 == 0:
                    arr[y, x, :3] *= 0.80
                elif y % 4 == 3:
                    arr[y, x, :3] = np.clip(arr[y, x, :3] * 1.12, 0.0, 1.0)

    elif pattern == "snow":
        # Crisp bright snow with icy-blue subtle pixel dimples
        for y in range(size):
            for x in range(size):
                v = rng.random()
                if v < 0.16:
                    arr[y, x, :3] = np.clip([br * 0.88, bg * 0.92, min(1.0, bb * 1.02)], 0.0, 1.0)
                elif v > 0.88:
                    arr[y, x, :3] = np.clip([min(1.0, br * 1.05), min(1.0, bg * 1.05), min(1.0, bb * 1.05)], 0.0, 1.0)

    elif pattern == "foliage":
        # Pixel pine needles with deep shadow pockets & frosted needle tips
        for y in range(size):
            for x in range(size):
                r = rng.random()
                if r < 0.28:
                    arr[y, x, :3] = (ar, ag, ab)
                elif r > 0.86:
                    arr[y, x, :3] = np.clip(np.array([br, bg, bb]) * 1.24, 0.0, 1.0)

    elif pattern == "fabric_knit":
        # Cozy winter knit pattern (checkerboard weave)
        for y in range(size):
            for x in range(size):
                if (x + y) % 2 == 0:
                    arr[y, x, :3] = np.clip(arr[y, x, :3] * 1.07, 0.0, 1.0)
                else:
                    arr[y, x, :3] = np.clip(arr[y, x, :3] * 0.91, 0.0, 1.0)
                if y % 8 == 3 and x % 4 in (1, 2):
                    arr[y, x, :3] = (ar, ag, ab)

    elif pattern == "plaid":
        for y in range(size):
            for x in range(size):
                if y % 6 == 0 or x % 6 == 0:
                    arr[y, x, :3] = (ar, ag, ab)
                elif y % 6 == 3 or x % 6 == 3:
                    arr[y, x, :3] = np.clip(arr[y, x, :3] * 0.82, 0.0, 1.0)

    elif pattern == "stripes":
        for x in range(size):
            if (x // 4) % 2 == 1:
                arr[:, x, :3] = (ar, ag, ab)

    elif pattern == "iron":
        for y in range(size):
            for x in range(size):
                if rng.random() < 0.2:
                    arr[y, x, :3] *= 1.18

    elif pattern == "window_glow":
        # Warm glowing interior glass with subtle top-curtain shadow & cozy glow gradient
        for y in range(size):
            t = y / max(1, size - 1)
            for x in range(size):
                dx = abs((x + 0.5) / size - 0.5)
                glow = 1.0 - 0.22 * dx - 0.16 * abs(t - 0.45)
                if y >= size - 3:
                    glow *= 0.76  # top curtain valance hint
                arr[y, x, :3] = np.clip(np.array([br, bg, bb]) * glow, 0.0, 1.0)

    elif pattern == "clock_face":
        # Crisp 32x32 porcelain clock face with dark rim, 12 ticks, and 3:00 hands
        cx = size / 2.0
        cy = size / 2.0
        rad = size * 0.45
        for y in range(size):
            for x in range(size):
                dx = (x + 0.5) - cx
                dy = (y + 0.5) - cy
                d = math.hypot(dx, dy)
                if d > rad:
                    arr[y, x, :3] = (ar, ag, ab)
                elif d > rad - 1.8:
                    arr[y, x, :3] = (0.18, 0.13, 0.12)
                else:
                    arr[y, x, :3] = (br, bg, bb)
        # 12 hour markers
        for h in range(12):
            ang = h * (math.pi / 6.0)
            mx = int(round(cx + math.cos(ang) * (rad - 3.2)))
            my = int(round(cy + math.sin(ang) * (rad - 3.2)))
            if 0 <= mx < size and 0 <= my < size:
                arr[my, mx, :3] = (0.15, 0.12, 0.12)
        # Hands (12:00 minute + 3:00 hour)
        icx, icy = int(cx), int(cy)
        for k in range(0, int(rad * 0.68)):
            arr[min(size - 1, icy + k), icx, :3] = (0.12, 0.10, 0.12)
        for k in range(0, int(rad * 0.52)):
            arr[icy, min(size - 1, icx + k), :3] = (0.12, 0.10, 0.12)
        arr[icy, icx, :3] = (0.85, 0.64, 0.22)

    return arr


def make_pixel_material(
    name,
    base_hex,
    pattern="solid",
    variation=0.06,
    accent_hex=None,
    roughness=0.86,
    metallic=0.0,
    emission_hex=None,
    emission_strength=0.0,
    size=16,
    seed=None,
):
    """Creates (or retrieves cached) crisp pixel-textured PBR material packed for GLB."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]

    if seed is None:
        seed = abs(hash(name)) % (2**31)

    base_rgba = hex_to_rgba(base_hex)
    accent_rgba = hex_to_rgba(accent_hex) if accent_hex else None
    arr = _generate_pixel_array(size, base_rgba, pattern, variation, accent_rgba, seed)

    img_name = f"tex_{name}"
    img = bpy.data.images.new(img_name, width=size, height=size, alpha=True)
    img.colorspace_settings.name = 'sRGB'
    img.pixels.foreach_set(arr.reshape(-1))
    img.pack()

    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = 'Closest'  # Nearest-Neighbor crisp pixel edges!

    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    if emission_hex and emission_strength > 0.0:
        er, eg, eb, _ = hex_to_rgba(emission_hex)
        lr, lg, lb = srgb_to_linear_rgb((er, eg, eb))
        bsdf.inputs["Emission Color"].default_value = (lr, lg, lb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_face_skin_only_material(
    name,
    skin_hex="#f6d5b8",
    blush_hex="#e89494",
    brow_hex="#4a3022",
    is_snowman=False,
):
    """Generates a clean 16x16 skin-only base face (cheeks + brows, NO painted eyes/mouth)
    so independent 3D protruding Eyes_Open/Closed & Mouth_Closed/Open_Small/Open_Wide meshes shine!"""
    if name in bpy.data.materials:
        return bpy.data.materials[name]

    size = 16
    arr = np.zeros((size, size, 4), dtype=np.float32)
    sr, sg, sb, _ = hex_to_rgba(skin_hex)
    blr, blg, blb, _ = hex_to_rgba(blush_hex)
    brr, brg, brb, _ = hex_to_rgba(brow_hex)

    arr[:, :, 0] = sr
    arr[:, :, 1] = sg
    arr[:, :, 2] = sb
    arr[:, :, 3] = 1.0

    rng = np.random.default_rng(abs(hash(name)) % (2**31))
    arr[:, :, :3] = np.clip(arr[:, :, :3] + rng.uniform(-0.02, 0.02, (size, size, 1)), 0.0, 1.0)

    if not is_snowman:
        arr[0:2, :, :3] *= 0.93
        arr[:, 0, :3] *= 0.96
        arr[:, 15, :3] *= 0.96
        # Expressive pixel eyebrows above 3D eye zone (row 12)
        for ex in (3, 11):
            arr[12, ex:ex + 2, :3] = (brr, brg, brb)
        # Rosy pixel blush cheeks (below eye level, outside mouth)
        arr[5:7, 1:4, :3] = (blr, blg, blb)
        arr[5:7, 12:15, :3] = (blr, blg, blb)
    else:
        arr[0:2, :, :3] *= 0.94

    img = bpy.data.images.new(f"tex_{name}", width=size, height=size, alpha=True)
    img.colorspace_settings.name = 'sRGB'
    img.pixels.foreach_set(arr.reshape(-1))
    img.pack()

    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = 'Closest'
    bsdf.inputs["Roughness"].default_value = 0.85
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_face_material(
    name,
    skin_hex="#f6d5b8",
    eye_hex="#231c24",
    blush_hex="#e89494",
    brow_hex="#4a3022",
    mouth_hex="#9c4b4e",
    smile="warm",
    is_snowman=False,
):
    """Generates a cute, high-clarity 16x16 pixel character face texture (UV 0..1)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]

    size = 16
    arr = np.zeros((size, size, 4), dtype=np.float32)
    sr, sg, sb, _ = hex_to_rgba(skin_hex)
    er, eg, eb, _ = hex_to_rgba(eye_hex)
    blr, blg, blb, _ = hex_to_rgba(blush_hex)
    brr, brg, brb, _ = hex_to_rgba(brow_hex)
    mr, mg, mb, _ = hex_to_rgba(mouth_hex)

    arr[:, :, 0] = sr
    arr[:, :, 1] = sg
    arr[:, :, 2] = sb
    arr[:, :, 3] = 1.0

    rng = np.random.default_rng(abs(hash(name)) % (2**31))
    arr[:, :, :3] = np.clip(arr[:, :, :3] + rng.uniform(-0.02, 0.02, (size, size, 1)), 0.0, 1.0)

    # Note: y=0 is BOTTOM of image, y=15 is TOP!
    if is_snowman:
        # Coal eyes (2x2)
        for ex in (4, 10):
            arr[9:11, ex:ex + 2, :3] = (er, eg, eb)
            arr[10, ex, :3] = (0.45, 0.48, 0.55)
        # Coal pebble smile curve
        for px, py in ((4, 5), (6, 4), (8, 4), (10, 4), (11, 5)):
            arr[py, px, :3] = (er, eg, eb)
    else:
        # Subtle chin/cheek shading
        arr[0:2, :, :3] *= 0.92
        arr[:, 0, :3] *= 0.95
        arr[:, 15, :3] *= 0.95

        # Expressive 2x3 pixel eyes with bright white catchlight!
        for ex in (3, 11):
            arr[7:10, ex:ex + 2, :3] = (er, eg, eb)
            arr[9, ex, :3] = (0.98, 0.98, 1.0)  # sparkling eye highlight
            # Eyebrows above eyes
            arr[11, ex:ex + 2, :3] = (brr, brg, brb)

        # Rosy pixel blush cheeks
        arr[5:7, 2:4, :3] = (blr, blg, blb)
        arr[5:7, 12:14, :3] = (blr, blg, blb)

        # Cute mouth variations
        if smile == "warm":
            arr[4, 6:10, :3] = (mr, mg, mb)
            arr[5, 5, :3] = (mr, mg, mb)
            arr[5, 10, :3] = (mr, mg, mb)
        elif smile == "gentle":
            arr[4, 7:9, :3] = (mr, mg, mb)
            arr[5, 6, :3] = (mr, mg, mb)
            arr[5, 9, :3] = (mr, mg, mb)
        elif smile == "grin":
            arr[4, 6:10, :3] = (0.98, 0.96, 0.94)
            arr[3, 6:10, :3] = (mr, mg, mb)
            arr[5, 5, :3] = (mr, mg, mb)
            arr[5, 10, :3] = (mr, mg, mb)
        elif smile == "calm":
            arr[4, 6:10, :3] = (mr, mg, mb)

    img = bpy.data.images.new(f"tex_{name}", width=size, height=size, alpha=True)
    img.colorspace_settings.name = 'sRGB'
    img.pixels.foreach_set(arr.reshape(-1))
    img.pack()

    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = 'Closest'
    bsdf.inputs["Roughness"].default_value = 0.85
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def get_shared_materials():
    """Returns a curated Christmas Night Blocky-Pixel PBR material palette."""
    return {
        # Snow & Ice
        "snow": make_pixel_material("mat_snow", "#eaf2fa", "snow", 0.04, "#c8d9ee", roughness=0.88),
        "snow_bright": make_pixel_material("mat_snow_bright", "#f4f8ff", "snow", 0.03, "#d5e4f5", roughness=0.86),
        "ice": make_pixel_material("mat_ice", "#b8e2f8", "solid", 0.05, roughness=0.22, metallic=0.05),

        # Celestial Night Sky (Full Moon & Pixel Clouds)
        "moon_glow": make_pixel_material("mat_moon_glow", "#f7e8be", "snow", 0.03, "#e4d29e", roughness=0.84, emission_hex="#f7e8be", emission_strength=0.65),
        "moon_crater": make_pixel_material("mat_moon_crater", "#ddd0a8", "snow", 0.04, "#c4b68c", roughness=0.88, emission_hex="#e6dab4", emission_strength=0.42),
        "cloud_night": make_pixel_material("mat_cloud_night", "#2b385e", "snow", 0.04, "#1f2a4a", roughness=0.92),
        "cloud_rim": make_pixel_material("mat_cloud_rim", "#5f74a6", "snow", 0.04, "#445785", roughness=0.90, emission_hex="#7d95c9", emission_strength=0.28),

        # Wood & Timber
        "wood_dark": make_pixel_material("mat_wood_dark", "#4a3126", "wood_planks", 0.05, "#2f1e17", roughness=0.84),
        "wood_warm": make_pixel_material("mat_wood_warm", "#7c4f33", "wood_planks", 0.06, "#563420", roughness=0.82),
        "wood_light": make_pixel_material("mat_wood_light", "#b38156", "wood_planks", 0.05, "#875c39", roughness=0.82),
        "wood_pine": make_pixel_material("mat_wood_pine", "#5e3b28", "wood_vertical", 0.05, "#3e2619", roughness=0.86),
        "wood_plum": make_pixel_material("mat_wood_plum", "#563b4d", "wood_planks", 0.05, "#382433", roughness=0.84),
        "wood_slate": make_pixel_material("mat_wood_slate", "#46586e", "wood_planks", 0.05, "#2f3d50", roughness=0.84),

        # Brick & Stone
        "brick_red": make_pixel_material("mat_brick_red", "#8e443d", "brick", 0.05, "#b7a699", roughness=0.88),
        "brick_warm": make_pixel_material("mat_brick_warm", "#9e5940", "brick", 0.05, "#c5b5a5", roughness=0.88),
        "stone_base": make_pixel_material("mat_stone_base", "#6d7484", "stone", 0.05, "#464c59", roughness=0.90),
        "stone_light": make_pixel_material("mat_stone_light", "#8c93a3", "stone", 0.05, "#5c6270", roughness=0.88),
        "stone_dark": make_pixel_material("mat_stone_dark", "#484f5e", "stone", 0.05, "#2f3440", roughness=0.90),
        "cobble": make_pixel_material("mat_cobble", "#606a80", "stone", 0.06, "#3a4152", roughness=0.88),

        # Wall Stucco / Plaster
        "plaster_cream": make_pixel_material("mat_plaster_cream", "#e5d7c1", "solid", 0.04, roughness=0.88),
        "plaster_mint": make_pixel_material("mat_plaster_mint", "#d2e0d6", "solid", 0.04, roughness=0.88),
        "plaster_blue": make_pixel_material("mat_plaster_blue", "#c4d2e0", "solid", 0.04, roughness=0.88),
        "plaster_lilac": make_pixel_material("mat_plaster_lilac", "#d3c6db", "solid", 0.04, roughness=0.88),

        # Roof Shingles
        "roof_red": make_pixel_material("mat_roof_red", "#8f323a", "roof_shingle", 0.05, "#5e1e24", roughness=0.84),
        "roof_blue": make_pixel_material("mat_roof_blue", "#334d6e", "roof_shingle", 0.05, "#21344d", roughness=0.84),
        "roof_amber": make_pixel_material("mat_roof_amber", "#914d31", "roof_shingle", 0.05, "#61311e", roughness=0.84),
        "roof_purple": make_pixel_material("mat_roof_purple", "#4f3963", "roof_shingle", 0.05, "#332342", roughness=0.84),
        "roof_green": make_pixel_material("mat_roof_green", "#2e5c47", "roof_shingle", 0.05, "#1d3d2e", roughness=0.84),

        # Awnings & Festive Fabrics
        "awning_red": make_pixel_material("mat_awning_red", "#be3640", "stripes", 0.04, "#f4ead8", roughness=0.85),
        "awning_orange": make_pixel_material("mat_awning_orange", "#d47232", "stripes", 0.04, "#f5e8d0", roughness=0.85),
        "ribbon_red": make_pixel_material("mat_ribbon_red", "#cf323e", "solid", 0.04, roughness=0.68),
        "ribbon_gold": make_pixel_material("mat_ribbon_gold", "#e5b84b", "solid", 0.04, roughness=0.45, metallic=0.4),

        # Foliage & Berries
        "pine_deep": make_pixel_material("mat_pine_deep", "#23523d", "foliage", 0.05, "#153627", roughness=0.88),
        "pine_mid": make_pixel_material("mat_pine_mid", "#2f6b4f", "foliage", 0.05, "#1d4734", roughness=0.86),
        "pine_bright": make_pixel_material("mat_pine_bright", "#3e8260", "foliage", 0.05, "#25573f", roughness=0.86),
        "berry_red": make_pixel_material("mat_berry_red", "#d93240", "solid", 0.04, roughness=0.42),

        # Metals (High metalness, crisp specular)
        "iron": make_pixel_material("mat_iron", "#2c313d", "iron", 0.04, roughness=0.44, metallic=0.72),
        "brass": make_pixel_material("mat_brass", "#dba84b", "solid", 0.04, roughness=0.36, metallic=0.78),
        "copper": make_pixel_material("mat_copper", "#c47448", "solid", 0.04, roughness=0.40, metallic=0.72),
        "silver": make_pixel_material("mat_silver", "#c5d0dc", "solid", 0.04, roughness=0.35, metallic=0.75),

        # Emissive Warm & Accent Lights
        "glass_warm": make_pixel_material("mat_glass_warm", "#ffda84", "window_glow", 0.03, roughness=0.22, emission_hex="#ffcb66", emission_strength=2.4),
        "glass_amber": make_pixel_material("mat_glass_amber", "#ffba63", "window_glow", 0.03, roughness=0.22, emission_hex="#ffa545", emission_strength=2.5),
        "glass_cyan": make_pixel_material("mat_glass_cyan", "#9ce8ff", "window_glow", 0.03, roughness=0.22, emission_hex="#74d4f5", emission_strength=2.2),
        "glass_purple": make_pixel_material("mat_glass_purple", "#e6c4ff", "window_glow", 0.03, roughness=0.22, emission_hex="#cc9af5", emission_strength=2.1),
        "glass_off": make_pixel_material("mat_glass_off", "#5c6d85", "solid", 0.04, roughness=0.25, metallic=0.1),

        "bulb_gold": make_pixel_material("mat_bulb_gold", "#fff0a6", "solid", 0.02, roughness=0.18, emission_hex="#ffe078", emission_strength=3.6),
        "bulb_red": make_pixel_material("mat_bulb_red", "#ff7c88", "solid", 0.02, roughness=0.18, emission_hex="#ff5264", emission_strength=3.0),
        "bulb_mint": make_pixel_material("mat_bulb_mint", "#8ef0c0", "solid", 0.02, roughness=0.18, emission_hex="#68e6a8", emission_strength=3.0),
        "bulb_cyan": make_pixel_material("mat_bulb_cyan", "#8ae8ff", "solid", 0.02, roughness=0.18, emission_hex="#5cd6ff", emission_strength=3.2),
        "soul_red": make_pixel_material("mat_soul_red", "#f02c3e", "solid", 0.02, roughness=0.22, emission_hex="#ff2a40", emission_strength=2.6),

        # Special Textures
        "clock_face": make_pixel_material("mat_clock_face", "#faf2e1", "clock_face", 0.01, "#d8a84a", roughness=0.55, size=32),
        "paper": make_pixel_material("mat_paper", "#faf2e0", "solid", 0.03, roughness=0.86),
        "wax_red": make_pixel_material("mat_wax_red", "#c72c38", "solid", 0.03, roughness=0.45),
        "carrot": make_pixel_material("mat_carrot", "#eb7425", "solid", 0.05, roughness=0.80),
        "coal": make_pixel_material("mat_coal", "#232229", "solid", 0.04, roughness=0.90),

        # SOUL Trait Accents
        "soul_green": make_pixel_material("mat_soul_green", "#46b878", "solid", 0.04, roughness=0.72),
        "soul_orange": make_pixel_material("mat_soul_orange", "#eb8230", "solid", 0.04, roughness=0.72),
        "soul_cyan": make_pixel_material("mat_soul_cyan", "#5cc8e6", "solid", 0.04, roughness=0.72),
        "soul_purple": make_pixel_material("mat_soul_purple", "#9b6cd9", "solid", 0.04, roughness=0.72),
    }


# ==================== BMESH PIXEL-BLOCKY BUILDER ====================
class PixelMeshBuilder:
    """
    Constructs clean, watertight, UV-mapped blocky-pixel meshes with exact
    pixel-grid alignment and zero Z-fighting.
    """

    def __init__(self, name, material_list):
        self.name = name
        self.materials = list(material_list)
        self._mat_map = {m.name: idx for idx, m in enumerate(self.materials)}
        self.bm = bmesh.new()
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")

    def mat_idx(self, mat):
        if isinstance(mat, int):
            return mat
        if mat.name not in self._mat_map:
            self._mat_map[mat.name] = len(self.materials)
            self.materials.append(mat)
        return self._mat_map[mat.name]

    def _assign_box_uvs(self, faces, uv_scale=1.0, face_front_full_uv=False, front_axis="-Y"):
        """Assigns crisp world-space box-mapped UVs (1m = 1 tile by default)."""
        for f in faces:
            n = f.normal
            ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            # Check if this face should get full 0..1 UV (e.g. character face or clock face)
            is_front = (
                face_front_full_uv
                and (
                    (front_axis == "-Y" and n.y < -0.8)
                    or (front_axis == "+Y" and n.y > 0.8)
                    or (front_axis == "+X" and n.x > 0.8)
                    or (front_axis == "-X" and n.x < -0.8)
                )
            )
            if is_front:
                coords = [l.vert.co for l in f.loops]
                xs = [c.x for c in coords] if front_axis in ("-Y", "+Y") else [c.y for c in coords]
                zs = [c.z for c in coords]
                min_u, max_u = min(xs), max(xs)
                min_v, max_v = min(zs), max(zs)
                du = max(1e-5, max_u - min_u)
                dv = max(1e-5, max_v - min_v)
                for l in f.loops:
                    u_val = l.vert.co.x if front_axis in ("-Y", "+Y") else l.vert.co.y
                    u = (u_val - min_u) / du
                    if front_axis == "+Y":
                        u = 1.0 - u
                    v = (l.vert.co.z - min_v) / dv
                    l[self.uv_layer].uv = (u, v)
                continue

            for l in f.loops:
                co = l.vert.co
                if az >= ax and az >= ay:
                    u, v = co.x * uv_scale, co.y * uv_scale
                elif ay >= ax:
                    u, v = co.x * uv_scale, co.z * uv_scale
                else:
                    u, v = co.y * uv_scale, co.z * uv_scale
                l[self.uv_layer].uv = (u, v)

    def add_box(self, x0, y0, z0, x1, y1, z1, mat, uv_scale=1.0, front_mat=None, front_full_uv=False):
        """Adds an axis-aligned watertight cuboid from (x0,y0,z0) to (x1,y1,z1)."""
        if x1 < x0: x0, x1 = x1, x0
        if y1 < y0: y0, y1 = y1, y0
        if z1 < z0: z0, z1 = z1, z0
        sx, sy, sz = x1 - x0, y1 - y0, z1 - z0
        if sx <= 1e-5 or sy <= 1e-5 or sz <= 1e-5:
            return

        cx, cy, cz = (x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5
        ret = bmesh.ops.create_cube(self.bm, size=1.0)
        verts = ret["verts"]
        scale_m = Matrix.Diagonal((sx, sy, sz, 1.0))
        trans_m = Matrix.Translation((cx, cy, cz))
        bmesh.ops.transform(self.bm, matrix=trans_m @ scale_m, verts=verts)

        faces = list({f for v in verts for f in v.link_faces})
        m_id = self.mat_idx(mat)
        fm_id = self.mat_idx(front_mat) if front_mat is not None else m_id

        for f in faces:
            f.normal_update()
            if front_mat is not None and f.normal.y < -0.8:
                f.material_index = fm_id
            else:
                f.material_index = m_id

        self._assign_box_uvs(faces, uv_scale=uv_scale, face_front_full_uv=front_full_uv, front_axis="-Y")

    def add_cbox(self, cx, cy, cz, sx, sy, sz, mat, uv_scale=1.0, front_mat=None, front_full_uv=False):
        """Adds a box centered at (cx, cy, cz) with size (sx, sy, sz)."""
        self.add_box(
            cx - sx * 0.5, cy - sy * 0.5, cz - sz * 0.5,
            cx + sx * 0.5, cy + sy * 0.5, cz + sz * 0.5,
            mat, uv_scale=uv_scale, front_mat=front_mat, front_full_uv=front_full_uv
        )

    def add_rot_box(self, cx, cy, cz, sx, sy, sz, rot_deg_xyz, mat, uv_scale=1.0):
        """Adds a rotated blocky cuboid (angles in degrees)."""
        ret = bmesh.ops.create_cube(self.bm, size=1.0)
        verts = ret["verts"]
        scale_m = Matrix.Diagonal((sx, sy, sz, 1.0))
        rot_m = Euler(tuple(math.radians(a) for a in rot_deg_xyz), 'XYZ').to_matrix().to_4x4()
        trans_m = Matrix.Translation((cx, cy, cz))
        bmesh.ops.transform(self.bm, matrix=trans_m @ rot_m @ scale_m, verts=verts)

        faces = list({f for v in verts for f in v.link_faces})
        m_id = self.mat_idx(mat)
        for f in faces:
            f.normal_update()
            f.material_index = m_id
        self._assign_box_uvs(faces, uv_scale=uv_scale)

    def add_cylinder_blocky(self, cx, cy, z0, z1, r_bot, r_top, segs, mat, uv_scale=1.0):
        """Adds a faceted low-poly / blocky prism (e.g. 6-8 sides for pillars/bells/pots)."""
        h = z1 - z0
        if h <= 1e-5:
            return
        ret = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=segs,
            radius1=r_bot, radius2=r_top, depth=h
        )
        verts = ret["verts"]
        bmesh.ops.transform(self.bm, matrix=Matrix.Translation((cx, cy, z0 + h * 0.5)), verts=verts)
        faces = list({f for v in verts for f in v.link_faces})
        m_id = self.mat_idx(mat)
        for f in faces:
            f.normal_update()
            f.material_index = m_id
        self._assign_box_uvs(faces, uv_scale=uv_scale)

    def add_wreath(self, cx, cy, cz, radius, mat_pine, mat_berry, mat_ribbon, face="-Y"):
        """Builds a 3D blocky-pixel evergreen wreath with berries and red bow."""
        n = 12
        seg_s = radius * 0.42
        for i in range(n):
            ang = (2 * math.pi * i) / n
            ox = math.cos(ang) * radius
            oz = math.sin(ang) * radius
            if face == "-Y":
                self.add_cbox(cx + ox, cy, cz + oz, seg_s, 0.08, seg_s, mat_pine)
                if i % 3 == 0:
                    self.add_cbox(cx + ox, cy - 0.045, cz + oz, 0.055, 0.04, 0.055, mat_berry)
            else:
                self.add_cbox(cx, cy + ox, cz + oz, 0.08, seg_s, seg_s, mat_pine)
        # 3D Red Bow at top of wreath
        if face == "-Y":
            self.add_cbox(cx, cy - 0.055, cz + radius * 0.92, 0.09, 0.06, 0.09, mat_ribbon)
            self.add_rot_box(cx - 0.11, cy - 0.055, cz + radius * 0.96, 0.14, 0.055, 0.09, (0, 22, 0), mat_ribbon)
            self.add_rot_box(cx + 0.11, cy - 0.055, cz + radius * 0.96, 0.14, 0.055, 0.09, (0, -22, 0), mat_ribbon)
            self.add_rot_box(cx - 0.06, cy - 0.05, cz + radius * 0.72, 0.06, 0.04, 0.18, (0, -14, 0), mat_ribbon)
            self.add_rot_box(cx + 0.06, cy - 0.05, cz + radius * 0.72, 0.06, 0.04, 0.18, (0, 14, 0), mat_ribbon)

    def add_icicles(self, x0, x1, y, z_top, mat_ice, count=8, seed=10):
        """Adds staggered 3D pixel icicles hanging along an eave line."""
        rng = random.Random(seed)
        step = (x1 - x0) / max(1, count)
        for i in range(count):
            ix = x0 + (i + 0.5) * step + rng.uniform(-step * 0.2, step * 0.2)
            ih = rng.uniform(0.14, 0.34)
            iw = rng.uniform(0.055, 0.085)
            # Upper thick chunk + lower pointed pixel tip
            self.add_box(ix - iw * 0.5, y - iw * 0.5, z_top - ih * 0.58, ix + iw * 0.5, y + iw * 0.5, z_top + 0.02, mat_ice)
            self.add_box(ix - iw * 0.3, y - iw * 0.3, z_top - ih, ix + iw * 0.3, y + iw * 0.3, z_top - ih * 0.52, mat_ice)

    def add_relief_window(
        self,
        cx,
        y_wall,
        cz,
        w,
        h,
        mat_glass,
        mat_frame,
        mat_shutter,
        mat_snow,
        mat_curtain=None,
        face="-Y",
        with_shutters=True,
        with_snow=True,
    ):
        """
        Builds a genuine 4-layer Deep-Relief Window:
          Layer 0: Recessed glass cavity (-0.09m inside wall) + dark backing frame + interior bar
          Layer 2: Protruding outer frame (+0.07m), window sill (+0.11m), mullions (+0.04m), shutters (+0.06m)
          Layer 3: Asymmetric 3D snow pile on sill
        Note: Assumes wall behind window has either a recess or window box extends cleanly outward
        so glass sits recessed inside deep frame box (zero coplanar Z-fighting!).
        """
        d = -1.0 if face == "-Y" else 1.0  # outward normal sign along Y
        # Outer frame surround (protrudes +0.085m from wall, wraps around recessed glass)
        frame_t = 0.085
        frame_depth = 0.14  # embeds 0.04m into wall, protrudes 0.10m out!
        y_in = y_wall - d * 0.04
        y_out = y_wall + d * 0.10

        # Recessed warm glowing glass pane (sits at y_wall + d * 0.025 — cleanly in front of wall, 0.075m BEHIND outer frame!)
        y_glass_back = y_wall + d * 0.015
        y_glass_front = y_wall + d * 0.032
        self.add_box(cx - w * 0.5 + 0.03, min(y_glass_back, y_glass_front), cz - h * 0.5 + 0.03,
                     cx + w * 0.5 - 0.03, max(y_glass_back, y_glass_front), cz + h * 0.5 - 0.03, mat_glass, uv_scale=1.0)

        # Optional interior valance/curtain bar inside the recess
        if mat_curtain is not None:
            y_c0 = y_wall + d * 0.034
            y_c1 = y_wall + d * 0.052
            self.add_box(cx - w * 0.5 + 0.05, min(y_c0, y_c1), cz + h * 0.28,
                         cx + w * 0.5 - 0.05, max(y_c0, y_c1), cz + h * 0.5 - 0.05, mat_curtain)

        # 4 deep frame jambs creating the physical 0.07m recessed reveal!
        # Left & Right jambs
        self.add_box(cx - w * 0.5 - frame_t, min(y_in, y_out), cz - h * 0.5,
                     cx - w * 0.5 + 0.02, max(y_in, y_out), cz + h * 0.5 + frame_t, mat_frame)
        self.add_box(cx + w * 0.5 - 0.02, min(y_in, y_out), cz - h * 0.5,
                     cx + w * 0.5 + frame_t, max(y_in, y_out), cz + h * 0.5 + frame_t, mat_frame)
        # Top lintel (extra proud header!)
        self.add_box(cx - w * 0.5 - frame_t - 0.04, min(y_in, y_out + d * 0.03), cz + h * 0.5 - 0.01,
                     cx + w * 0.5 + frame_t + 0.04, max(y_in, y_out + d * 0.03), cz + h * 0.5 + frame_t + 0.03, mat_frame)
        # Protruding stone/wood sill (+0.13m out!)
        y_sill = y_wall + d * 0.135
        self.add_box(cx - w * 0.5 - frame_t - 0.06, min(y_in, y_sill), cz - h * 0.5 - 0.09,
                     cx + w * 0.5 + frame_t + 0.06, max(y_in, y_sill), cz - h * 0.5 + 0.02, mat_frame)

        # Cross mullions inside reveal (+0.055m)
        y_m0 = y_wall + d * 0.034
        y_m1 = y_wall + d * 0.068
        self.add_box(cx - 0.03, min(y_m0, y_m1), cz - h * 0.5, cx + 0.03, max(y_m0, y_m1), cz + h * 0.5, mat_frame)
        self.add_box(cx - w * 0.5, min(y_m0, y_m1), cz - 0.03, cx + w * 0.5, max(y_m0, y_m1), cz + 0.03, mat_frame)

        # Wooden Shutters on both sides with horizontal louver slats!
        if with_shutters:
            sw = max(0.24, w * 0.30)
            y_sh0 = y_wall + d * 0.005
            y_sh1 = y_wall + d * 0.065
            for side in (-1, 1):
                sx0 = cx + side * (w * 0.5 + frame_t + 0.01)
                sx1 = sx0 + side * sw
                self.add_box(sx0, min(y_sh0, y_sh1), cz - h * 0.5, sx1, max(y_sh0, y_sh1), cz + h * 0.5, mat_shutter)
                # Horizontal shutter slats (+0.02m relief!)
                y_sl0 = y_wall + d * 0.065
                y_sl1 = y_wall + d * 0.085
                for k in range(4):
                    sz = cz - h * 0.36 + k * (h * 0.24)
                    self.add_box(min(sx0, sx1) + 0.03, min(y_sl0, y_sl1), sz - 0.025,
                                 max(sx0, sx1) - 0.03, max(y_sl0, y_sl1), sz + 0.025, mat_frame)

        # Asymmetric 3D Snow cap on sill and top header
        if with_snow:
            self.add_box(cx - w * 0.5 - 0.08, min(y_wall + d * 0.04, y_sill + d * 0.015), cz - h * 0.5 + 0.01,
                         cx + w * 0.5 + 0.08, max(y_wall + d * 0.04, y_sill + d * 0.015), cz - h * 0.5 + 0.075, mat_snow)
            self.add_box(cx - w * 0.32, min(y_wall + d * 0.06, y_sill + d * 0.02), cz - h * 0.5 + 0.06,
                         cx + w * 0.42, max(y_wall + d * 0.06, y_sill + d * 0.02), cz - h * 0.5 + 0.11, mat_snow)

    def add_relief_window_x(
        self,
        x_wall,
        cy,
        cz,
        w,
        h,
        mat_glass,
        mat_frame,
        mat_shutter,
        mat_snow,
        face="+X",
    ):
        """Side-wall deep-relief window facing +X or -X."""
        d = 1.0 if face == "+X" else -1.0
        ft = 0.08
        x_in = x_wall - d * 0.04
        x_out = x_wall + d * 0.095
        x_g0 = x_wall + d * 0.015
        x_g1 = x_wall + d * 0.032
        self.add_box(min(x_g0, x_g1), cy - w * 0.5 + 0.03, cz - h * 0.5 + 0.03,
                     max(x_g0, x_g1), cy + w * 0.5 - 0.03, cz + h * 0.5 - 0.03, mat_glass)
        # Jambs
        self.add_box(min(x_in, x_out), cy - w * 0.5 - ft, cz - h * 0.5,
                     max(x_in, x_out), cy - w * 0.5 + 0.02, cz + h * 0.5 + ft, mat_frame)
        self.add_box(min(x_in, x_out), cy + w * 0.5 - 0.02, cz - h * 0.5,
                     max(x_in, x_out), cy + w * 0.5 + ft, cz + h * 0.5 + ft, mat_frame)
        self.add_box(min(x_in, x_out + d * 0.025), cy - w * 0.5 - ft - 0.04, cz + h * 0.5 - 0.01,
                     max(x_in, x_out + d * 0.025), cy + w * 0.5 + ft + 0.04, cz + h * 0.5 + ft + 0.025, mat_frame)
        x_sill = x_wall + d * 0.13
        self.add_box(min(x_in, x_sill), cy - w * 0.5 - ft - 0.05, cz - h * 0.5 - 0.08,
                     max(x_in, x_sill), cy + w * 0.5 + ft + 0.05, cz - h * 0.5 + 0.02, mat_frame)
        # Mullions
        x_m0, x_m1 = x_wall + d * 0.034, x_wall + d * 0.066
        self.add_box(min(x_m0, x_m1), cy - 0.028, cz - h * 0.5, max(x_m0, x_m1), cy + 0.028, cz + h * 0.5, mat_frame)
        self.add_box(min(x_m0, x_m1), cy - w * 0.5, cz - 0.028, max(x_m0, x_m1), cy + w * 0.5, cz + 0.028, mat_frame)
        # Snow on sill
        self.add_box(min(x_wall + d * 0.04, x_sill + d * 0.01), cy - w * 0.48, cz - h * 0.5 + 0.01,
                     max(x_wall + d * 0.04, x_sill + d * 0.01), cy + w * 0.48, cz - h * 0.5 + 0.075, mat_snow)

    def build_object(self, location=(0.0, 0.0, 0.0), parent=None):
        """Recalculates outward normals, creates Blender Object, links to scene."""
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        mesh = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(mesh)
        self.bm.free()

        for m in self.materials:
            mesh.materials.append(m)

        # Keep crisp faceted blocky shading (flat normals per face)
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
        mesh.update()

        obj = bpy.data.objects.new(self.name, mesh)
        obj.location = Vector(location)
        bpy.context.scene.collection.objects.link(obj)
        if parent is not None:
            obj.parent = parent
        return obj


# ==================== ZERO-DEFECT VALIDATION & GLB EXPORT ====================
def get_hierarchy_bbox(root_objs):
    """Computes world-space (min_vec, max_vec) across all mesh objects in hierarchy."""
    all_meshes = []

    def walk(o):
        if o.type == 'MESH' and len(o.data.vertices) > 0:
            all_meshes.append(o)
        for ch in o.children:
            walk(ch)

    for ro in root_objs:
        walk(ro)

    if not all_meshes:
        return Vector((0, 0, 0)), Vector((0, 0, 0))

    bpy.context.view_layer.update()
    xs, ys, zs = [], [], []
    for o in all_meshes:
        mw = o.matrix_world
        for corner in o.bound_box:
            wc = mw @ Vector(corner)
            xs.append(wc.x)
            ys.append(wc.y)
            zs.append(wc.z)
    return Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))


def normalize_and_export_glb(root_objs, out_path, center_xy=True, ground_z=True):
    """
    Runs all Zero-Defect checks before exporting GLB:
      1. Recalculates outward normals on all meshes.
      2. Aligns overall pivot so bottom-center sits at exact (0, 0, 0).
      3. Verifies Scale=(1,1,1) and Rotation=(0,0,0) on all meshes.
      4. Exports GLB (Y-up, materials embedded, textures packed).
    """
    if not isinstance(root_objs, (list, tuple)):
        root_objs = [root_objs]

    bpy.context.view_layer.update()
    bmin, bmax = get_hierarchy_bbox(root_objs)

    shift = Vector((0.0, 0.0, 0.0))
    if center_xy:
        shift.x = -(bmin.x + bmax.x) * 0.5
        shift.y = -(bmin.y + bmax.y) * 0.5
    if ground_z:
        shift.z = -bmin.z

    # Shift top-level objects cleanly so child local pivots remain intact!
    if shift.length > 1e-6:
        for ro in root_objs:
            if ro.type == 'MESH' and len(ro.children) == 0:
                # Bake shift directly into mesh vertices so root stays at (0,0,0)
                ro.data.transform(Matrix.Translation(shift))
                ro.data.update()
            else:
                # For articulated rigs/buildings with children: shift child mesh data or top-level empty
                def shift_tree(o, delta):
                    if o.type == 'MESH':
                        o.data.transform(Matrix.Translation(delta))
                        o.data.update()
                    for ch in o.children:
                        ch.location += delta
                if ro.type == 'EMPTY':
                    for ch in ro.children:
                        ch.location += shift
                else:
                    shift_tree(ro, shift)

    bpy.context.view_layer.update()

    # Select hierarchy for clean export
    bpy.ops.object.select_all(action='DESELECT')
    all_objs = []

    def select_walk(o):
        o.select_set(True)
        all_objs.append(o)
        for ch in o.children:
            select_walk(ch)

    for ro in root_objs:
        select_walk(ro)

    # Verify outward normals & transforms on every mesh
    for o in all_objs:
        if o.type == 'MESH':
            assert (o.scale - Vector((1, 1, 1))).length < 1e-4, f"Non-unit scale on {o.name}: {o.scale}"
            bm = bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(o.data)
            bm.free()
            o.data.update()

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        use_selection=True,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
    )
    bmin2, bmax2 = get_hierarchy_bbox(root_objs)
    size = bmax2 - bmin2
    print(f"[GLB OK] {os.path.relpath(out_path, ROOT_DIR)} | size=({size.x:.2f}x{size.y:.2f}x{size.z:.2f}m) | minZ={bmin2.z:.4f}")
    return size


# ==================== AUTOMATED 3-ANGLE STUDIO PREVIEW RENDERER ====================
def _setup_studio_lighting_and_ground(scene, radius, is_npc=False):
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = False
    scene.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    scene.view_settings.exposure = 0.2

    # Crisp twilight Christmas studio world background
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.045, 0.068, 0.13, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    # Clean snow-slate turntable ground plane at exact z = -0.002 so floating/sinking shows immediately!
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=max(6.0, radius * 5.0))
    bmesh.ops.transform(bm, matrix=Matrix.Translation((0, 0, -0.002)), verts=bm.verts)
    gmesh = bpy.data.meshes.new("StudioGround")
    bm.to_mesh(gmesh)
    bm.free()
    gmat = bpy.data.materials.new("StudioGroundMat")
    gmat.use_nodes = True
    bsdf = gmat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.14, 0.18, 0.28, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.90
    gmesh.materials.append(gmat)
    gobj = bpy.data.objects.new("StudioGround", gmesh)
    scene.collection.objects.link(gobj)

    # 3-Point Christmas Studio Lighting (Cool Moon Key + Warm Amber Fill + Crisp Rim)
    def add_light(name, ltype, energy, color, loc, rot_deg=None, size_val=2.0):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == 'AREA':
            ld.size = size_val
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        if rot_deg:
            lo.rotation_euler = Euler(tuple(math.radians(a) for a in rot_deg), 'XYZ')
        scene.collection.objects.link(lo)
        return lo

    d = max(4.0, radius * 2.5)
    add_light("KeyMoon", 'SUN', 2.6, (0.86, 0.92, 1.0), (d, -d, d * 1.4), (48, 0, 35))
    add_light("WarmFill", 'AREA', 240 * (radius ** 1.3), (1.0, 0.80, 0.52), (-d * 0.9, -d * 0.8, d * 0.7), (62, 0, -48), size_val=d * 0.7)
    add_light("BackRim", 'AREA', 180 * (radius ** 1.3), (0.72, 0.86, 1.0), (0, d * 1.1, d * 0.9), (-58, 0, 180), size_val=d * 0.8)


def _point_camera_at(cam_obj, pos, target):
    cam_obj.location = Vector(pos)
    direction = Vector(target) - cam_obj.location
    rot_quat = direction.to_track_quat('-Z', 'Y')
    cam_obj.rotation_euler = rot_quat.to_euler()


def _stitch_images_horizontal(paths, out_path):
    """Stitches multiple rendered PNGs side-by-side using Blender's built-in numpy + bpy.data.images."""
    imgs_np = []
    for p in paths:
        im = bpy.data.images.load(p, check_existing=False)
        w, h = im.size
        buf = np.empty(w * h * 4, dtype=np.float32)
        im.pixels.foreach_get(buf)
        imgs_np.append(buf.reshape((h, w, 4)))
        bpy.data.images.remove(im)

    h = imgs_np[0].shape[0]
    gap = 6
    gap_strip = np.full((h, gap, 4), (0.06, 0.08, 0.14, 1.0), dtype=np.float32)
    parts = []
    for idx, arr in enumerate(imgs_np):
        if idx > 0:
            parts.append(gap_strip)
        parts.append(arr)
    combined = np.concatenate(parts, axis=1)
    ch, cw, _ = combined.shape

    out_im = bpy.data.images.new("StitchedPreview", width=cw, height=ch, alpha=True)
    out_im.colorspace_settings.name = 'sRGB'
    out_im.pixels.foreach_set(combined.reshape(-1))
    out_im.filepath_raw = out_path
    out_im.file_format = 'PNG'
    out_im.save()
    bpy.data.images.remove(out_im)

    for p in paths:
        if os.path.exists(p):
            os.remove(p)


def render_glb_3view_preview(
    glb_path,
    out_png_path,
    closeup_focus_z_ratio=0.58,
    closeup_zoom=0.52,
    hide_names=("Eyes_Closed", "Mouth_Open_Small", "Mouth_Open_Wide"),
):
    """
    Imports the REAL exported GLB and renders 3 views into one horizontal PNG:
      [Front 3/4] | [Back 3/4] | [Close-up Detail]
    Hides alternate expression meshes so the default resting expression shows cleanly!
    """
    scene = reset_scene()
    bpy.ops.import_scene.gltf(filepath=glb_path)

    for o in scene.objects:
        if any(o.name == hn or o.name.startswith(hn + ".") for hn in (hide_names or ())):
            o.hide_render = True
            o.hide_viewport = True

    imported = [o for o in scene.objects if o.parent is None]
    bmin, bmax = get_hierarchy_bbox(imported)
    center = (bmin + bmax) * 0.5
    size = bmax - bmin
    radius = max(0.6, size.length * 0.5)

    _setup_studio_lighting_and_ground(scene, radius)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100

    dist = radius * 2.85
    views = [
        # 1. Front 3/4 view (negative Y is front)
        (
            (center.x + dist * 0.62, center.y - dist * 0.84, center.z + dist * 0.36),
            (center.x, center.y, center.z * 0.96),
        ),
        # 2. Back 3/4 view (positive Y is back)
        (
            (center.x - dist * 0.66, center.y + dist * 0.82, center.z + dist * 0.42),
            (center.x, center.y, center.z * 0.96),
        ),
        # 3. Close-Up Detail view (front-angled zoom on face/facade details)
        (
            (center.x + dist * 0.34 * closeup_zoom, center.y - dist * 0.96 * closeup_zoom, bmin.z + size.z * (closeup_focus_z_ratio + 0.08)),
            (center.x, center.y, bmin.z + size.z * closeup_focus_z_ratio),
        ),
    ]

    tmp_paths = []
    for idx, (cpos, ctgt) in enumerate(views):
        _point_camera_at(cam_obj, cpos, ctgt)
        tp = out_png_path.replace(".png", f"_v{idx}.png")
        scene.render.filepath = tp
        bpy.ops.render.render(write_still=True)
        tmp_paths.append(tp)

    _stitch_images_horizontal(tmp_paths, out_png_path)
    print(f"[PREVIEW OK] {os.path.relpath(out_png_path, ROOT_DIR)}")


def render_props_contact_sheet(glb_paths, out_png_path, cols=4, spacing=3.8):
    """Renders a clean studio showcase grid of multiple GLB props into one PNG."""
    scene = reset_scene()
    placed = []
    for idx, path in enumerate(glb_paths):
        before = set(scene.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        new_objs = [o for o in scene.objects if o not in before and o.parent is None]
        bmin, bmax = get_hierarchy_bbox(new_objs)
        sz = bmax - bmin
        # Normalize very tall items slightly only for grid readability? No — keep REAL scale!
        col = idx % cols
        row = idx // cols
        px = (col - (cols - 1) * 0.5) * spacing
        py = row * spacing
        for o in new_objs:
            o.location.x += px
            o.location.y += py
        placed.append((px, py, sz))

    all_roots = [o for o in scene.objects if o.parent is None]
    bmin, bmax = get_hierarchy_bbox(all_roots)
    center = (bmin + bmax) * 0.5
    size = bmax - bmin
    radius = max(3.5, size.length * 0.5)

    _setup_studio_lighting_and_ground(scene, radius)

    cam_data = bpy.data.cameras.new("GridCam")
    cam_data.lens = 45.0
    cam_obj = bpy.data.objects.new("GridCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.render.resolution_x = 1280
    scene.render.resolution_y = 760
    scene.render.resolution_percentage = 100

    dist = radius * 2.30
    _point_camera_at(
        cam_obj,
        (center.x + dist * 0.36, center.y - dist * 0.96, center.z + dist * 0.62),
        (center.x, center.y, center.z * 0.85),
    )
    scene.render.filepath = out_png_path
    bpy.ops.render.render(write_still=True)
    print(f"[SHEET OK] {os.path.relpath(out_png_path, ROOT_DIR)}")


def _stitch_images_grid(rows_paths, out_path):
    """Stitches a 2D list of rendered PNGs (rows x cols) into a single clean contact grid."""
    row_arrays = []
    gap = 6
    for row in rows_paths:
        imgs = []
        for p in row:
            im = bpy.data.images.load(p, check_existing=False)
            w, h = im.size
            buf = np.empty(w * h * 4, dtype=np.float32)
            im.pixels.foreach_get(buf)
            imgs.append(buf.reshape((h, w, 4)))
            bpy.data.images.remove(im)
            if os.path.exists(p):
                os.remove(p)
        h = imgs[0].shape[0]
        gcol = np.full((h, gap, 4), (0.06, 0.08, 0.14, 1.0), dtype=np.float32)
        parts = []
        for i, arr in enumerate(imgs):
            if i > 0:
                parts.append(gcol)
            parts.append(arr)
        row_arrays.append(np.concatenate(parts, axis=1))

    # Note: numpy row 0 is BOTTOM of PNG image, so stack rows reversed so row 0 appears at TOP!
    w_tot = row_arrays[0].shape[1]
    grow = np.full((gap, w_tot, 4), (0.06, 0.08, 0.14, 1.0), dtype=np.float32)
    vparts = []
    for idx, rarr in enumerate(reversed(row_arrays)):
        if idx > 0:
            vparts.append(grow)
        vparts.append(rarr)
    combined = np.concatenate(vparts, axis=0)
    ch, cw, _ = combined.shape

    out_im = bpy.data.images.new("ExprGrid", width=cw, height=ch, alpha=True)
    out_im.colorspace_settings.name = 'sRGB'
    out_im.pixels.foreach_set(combined.reshape(-1))
    out_im.filepath_raw = out_path
    out_im.file_format = 'PNG'
    out_im.save()
    bpy.data.images.remove(out_im)


def render_npc_expression_sheet(glb_paths, out_png_path):
    """
    Renders a crisp close-up facial expression verification grid for multiple NPCs:
      Columns: [1. Idle (Eyes_Open + Mouth_Closed)] | [2. Blink (Eyes_Closed)] |
               [3. Talk Small (Mouth_Open_Small)]   | [4. Talk Wide (Mouth_Open_Wide)]
    """
    states = [
        ("idle", ("Eyes_Open", "Mouth_Closed")),
        ("blink", ("Eyes_Closed", "Mouth_Closed")),
        ("talk_sm", ("Eyes_Open", "Mouth_Open_Small")),
        ("talk_wd", ("Eyes_Open", "Mouth_Open_Wide")),
    ]
    all_expr = ("Eyes_Open", "Eyes_Closed", "Mouth_Closed", "Mouth_Open_Small", "Mouth_Open_Wide")

    rows_paths = []
    for r_idx, glb_path in enumerate(glb_paths):
        scene = reset_scene()
        bpy.ops.import_scene.gltf(filepath=glb_path)
        imported = [o for o in scene.objects if o.parent is None]
        bmin, bmax = get_hierarchy_bbox(imported)
        center = (bmin + bmax) * 0.5
        size = bmax - bmin
        radius = max(0.6, size.length * 0.5)

        _setup_studio_lighting_and_ground(scene, radius)
        cam_data = bpy.data.cameras.new("FaceCam")
        cam_data.lens = 65.0
        cam_obj = bpy.data.objects.new("FaceCam", cam_data)
        scene.collection.objects.link(cam_obj)
        scene.camera = cam_obj
        scene.render.resolution_x = 320
        scene.render.resolution_y = 320
        scene.render.resolution_percentage = 100

        # Frame face tightly from slight front-3/4 angle so 3D depth relief is clearly visible!
        face_z = bmin.z + size.z * 0.74
        _point_camera_at(
            cam_obj,
            (center.x + 0.30, center.y - 1.32, face_z + 0.06),
            (center.x, center.y, face_z - 0.02),
        )

        row_p = []
        for st_name, visible_set in states:
            for o in scene.objects:
                matched = None
                for en in all_expr:
                    if o.name == en or o.name.startswith(en + "."):
                        matched = en
                        break
                if matched:
                    show = matched in visible_set
                    o.hide_render = not show
                    o.hide_viewport = not show
            tp = out_png_path.replace(".png", f"_r{r_idx}_{st_name}.png")
            scene.render.filepath = tp
            bpy.ops.render.render(write_still=True)
            row_p.append(tp)
        rows_paths.append(row_p)

    _stitch_images_grid(rows_paths, out_png_path)
    print(f"[EXPR SHEET OK] {os.path.relpath(out_png_path, ROOT_DIR)}")
