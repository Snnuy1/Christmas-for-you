"""
build_interiors.py — Complete 3D Cutaway House Shells & Deep-Relief Furniture Library
for ALL 4 Phase 4 SOUL Houses (100% Blender bpy, Zero-Defect Standard):

Axis Convention (Blender export_yup=True -> Three.js):
  - Blender +Y = Three.js -Z (NORTH Back Wall — full architectural detail!)
  - Blender -Y = Three.js +Z (SOUTH Front Cutaway — low clean sill so camera NEVER clips!)
  - Blender -X / +X = Three.js -X / +X (WEST / EAST Side Walls!)

Exports 22 .glb assets into assets/models/phase4/interiors/:
  Room Cutaway Shells (4):
    - room_shell_kindness.glb
    - room_shell_patience.glb
    - room_shell_bravery.glb
    - room_shell_perseverance.glb
  Deep-Relief Furniture & Decor (18):
    - int_fireplace.glb          (with animated `Fire_Flame` + 3 stockings + mantel candles)
    - int_bakery_counter.glb     (Kindness pastry display counter with 3D cakes & gingerbread)
    - int_tea_table.glb          (Kindness round table with copper cinnamon teapot & cups)
    - int_wood_chair.glb         (Slatted timber chair with real gaps & cushion)
    - int_shelf_bakery.glb       (Pantry rack with jars, loaves & copper pans)
    - int_grandfather_clock.glb  (Patience heirloom walnut clock with swinging `Clock_Pendulum`)
    - int_study_desk.glb         (Patience writing desk with candlestick, Note & pastel books)
    - int_cozy_bed.glb           (Carved wood bed with mattress, folded quilt & 2 3D pillows)
    - int_reading_bench.glb      (Cushioned window bench with folded throw blanket)
    - int_studio_easel.glb       (Bravery studio easel with 3D Christmas Gate painting)
    - int_art_table.glb          (Artist paint mixing desk with jars, palette & desk lamp)
    - int_canvas_rack.glb        (Wooden rack with 4 leaned framed paintings)
    - int_cozy_sofa.glb          (Plush 2-seater sofa with armrests & angled pillows)
    - int_grand_bookshelf.glb    (4-shelf bookcase packed with 30+ individual 3D books + Red Book)
    - int_library_desk.glb       (Perseverance study desk with Journal, candle & mini gramophone)
    - int_window_curtain.glb     (Recessed moonlit snow window + wooden rod + 3D draped curtains)
    - int_mini_tree.glb          (Potted indoor mini Christmas tree with ornaments & warm bulbs)
    - int_floor_lamp.glb         (Tall brass standing floor lamp with glowing warm shade)
    - int_rug_warm.glb / int_rug_cool.glb / int_rug_plum.glb (3-layer woven rugs)
    - int_exit_mat.glb           (Cutaway South threshold doormat + brass sill)
"""

import os
import math
import random
import bpy
from mathutils import Vector, Euler

from common_utils import (
    PX, ROOT_DIR, MODELS_DIR, PREVIEWS_DIR,
    reset_scene, get_shared_materials, make_pixel_material,
    PixelMeshBuilder, normalize_and_export_glb, get_hierarchy_bbox,
    render_props_contact_sheet, _setup_studio_lighting_and_ground,
    _point_camera_at, _stitch_images_horizontal,
)

INT_DIR = os.path.join(MODELS_DIR, "phase4", "interiors")
os.makedirs(INT_DIR, exist_ok=True)


def _new_empty(name, loc=(0, 0, 0), parent=None):
    em = bpy.data.objects.new(name, None)
    em.location = Vector(loc)
    bpy.context.scene.collection.objects.link(em)
    if parent is not None:
        em.parent = parent
    return em


def _get_interior_mats():
    M = get_shared_materials()
    M.update({
        "floor_oak": make_pixel_material("int_floor_oak", "#9b6d46", "wood_planks", 0.05, "#6b482c", roughness=0.82),
        "floor_walnut": make_pixel_material("int_floor_walnut", "#5a4238", "wood_planks", 0.05, "#3b2a24", roughness=0.82),
        "floor_chestnut": make_pixel_material("int_floor_chestnut", "#7e4d34", "wood_planks", 0.05, "#553120", roughness=0.82),
        "floor_plum": make_pixel_material("int_floor_plum", "#513946", "wood_planks", 0.05, "#34222c", roughness=0.82),

        "wall_cream": make_pixel_material("int_wall_cream", "#e8dac2", "solid", 0.035, roughness=0.90),
        "wall_blue": make_pixel_material("int_wall_blue", "#b5c6da", "solid", 0.035, roughness=0.90),
        "wall_brick": make_pixel_material("int_wall_brick", "#9d5740", "brick", 0.05, "#c5b3a2", roughness=0.88),
        "wall_lilac": make_pixel_material("int_wall_lilac", "#c6b6cf", "solid", 0.035, roughness=0.90),

        "curtain_red": make_pixel_material("int_curtain_red", "#a83340", "fabric_knit", 0.04, "#7d222c", roughness=0.88),
        "curtain_blue": make_pixel_material("int_curtain_blue", "#4b6c8c", "fabric_knit", 0.04, "#314a63", roughness=0.88),
        "curtain_plum": make_pixel_material("int_curtain_plum", "#6e4678", "fabric_knit", 0.04, "#4c2e54", roughness=0.88),

        "sofa_orange": make_pixel_material("int_sofa_orange", "#c96838", "fabric_knit", 0.04, "#9c4b24", roughness=0.88),
        "sofa_cream": make_pixel_material("int_sofa_cream", "#ede2cf", "fabric_knit", 0.03, "#d2c2a8", roughness=0.88),
        "quilt_cyan": make_pixel_material("int_quilt_cyan", "#4d85a6", "plaid", 0.04, "#85bcd9", roughness=0.88),
        "rug_warm": make_pixel_material("int_rug_warm", "#9e333d", "fabric_knit", 0.04, "#732028", roughness=0.90),
        "rug_cool": make_pixel_material("int_rug_cool", "#3a6282", "fabric_knit", 0.04, "#25445e", roughness=0.90),
        "rug_plum": make_pixel_material("int_rug_plum", "#633c6e", "fabric_knit", 0.04, "#43254d", roughness=0.90),

        "night_glass": make_pixel_material("int_night_glass", "#1c2d54", "solid", 0.03, roughness=0.22, emission_hex="#3c5e9c", emission_strength=0.65),
        "fire_core": make_pixel_material("int_fire_core", "#ffcf52", "solid", 0.04, roughness=0.35, emission_hex="#ffaa2b", emission_strength=3.6),
        "fire_outer": make_pixel_material("int_fire_outer", "#ff6826", "solid", 0.04, roughness=0.40, emission_hex="#ff5a1f", emission_strength=2.8),
        "shade_warm": make_pixel_material("int_shade_warm", "#fff0c4", "fabric_knit", 0.02, "#f0d492", roughness=0.65, emission_hex="#ffdc88", emission_strength=1.9),
        "cake_frost": make_pixel_material("int_cake_frost", "#fff7ea", "snow", 0.02, "#ebd8c0", roughness=0.72),
        "ginger": make_pixel_material("int_ginger", "#b87038", "solid", 0.04, roughness=0.84),
        "glass_case": make_pixel_material("int_glass_case", "#c8e6f5", "solid", 0.02, roughness=0.18, metallic=0.1),
    })
    return M


# ==================== 1. FOUR DISTINCT 3D CUTAWAY ROOM SHELLS ====================
def _build_room_shell(name, out_glb, k_floor, k_wall, k_trim, k_accent, seed=1):
    """
    8.4m (W) x 6.8m (D) x 3.85m (H) 3D Cutaway Room:
      - Solid planked wood floor (z = 0..0.10m) with raised plank relief (+0.014m)
      - Full Back Wall (+Y = +3.30) and Left/Right Side Walls (-X = -4.10, +X = +4.10)
        with raised wainscoting panels, corner columns, baseboard, crown molding,
        and stepped cutaway down toward the front (-Y = -3.30) so camera NEVER clips!
    """
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder(name, list(M.values()))
    rng = random.Random(seed)

    hw, hd, wh = 4.20, 3.40, 3.80
    wt = 0.24  # wall thickness

    # 1. Planked Wood Floor (z = 0.0..0.10m) with individual subtle plank relief!
    b.add_box(-hw, -hd, 0.0, hw, hd, 0.08, M["wood_dark"])
    n_planks = 12
    pw = (2 * hd - 0.16) / n_planks
    for i in range(n_planks):
        y0 = -hd + 0.08 + i * pw
        y1 = y0 + pw - 0.025
        # Split each row into 2 staggered planks
        split_x = rng.uniform(-1.6, 1.6)
        for x0, x1 in ((-hw + 0.08, split_x - 0.015), (split_x + 0.015, hw - 0.08)):
            h_var = 0.095 + rng.uniform(0.0, 0.014)
            b.add_box(x0, y0, 0.075, x1, y1, h_var, M[k_floor])

    # 2. Full Back Wall (+Y = +hd, North in Three.js)
    b.add_box(-hw, hd - wt, 0.0, hw, hd, wh, M[k_wall])
    # Raised wainscoting paneling & top chair rail along Back Wall (+0.045m inward!)
    b.add_box(-hw + wt - 0.02, hd - wt - 0.045, 0.08, hw - wt + 0.02, hd - wt + 0.01, 0.92, M[k_trim])
    b.add_box(-hw + wt - 0.02, hd - wt - 0.075, 0.88, hw - wt + 0.02, hd - wt + 0.01, 0.98, M[k_trim])
    b.add_box(-hw + wt - 0.02, hd - wt - 0.070, 0.08, hw - wt + 0.02, hd - wt + 0.01, 0.22, M["wood_dark"])
    # Crown molding beam at top of back wall
    b.add_box(-hw, hd - wt - 0.10, wh - 0.18, hw, hd + 0.04, wh + 0.04, M[k_trim])
    # Recessed decorative wainscoting stiles every 1.2m
    for sx in (-3.2, -2.0, -0.8, 0.8, 2.0, 3.2):
        b.add_box(sx - 0.06, hd - wt - 0.065, 0.20, sx + 0.06, hd - wt - 0.03, 0.90, M["wood_dark"])

    # 3. Left (-X) & Right (+X) Side Walls (Full height at back half, gently stepped cutaway near front -Y!)
    for side in (-1, 1):
        wx0 = -hw if side == -1 else hw - wt
        wx1 = -hw + wt if side == -1 else hw
        in_x = -hw + wt if side == -1 else hw - wt
        in_dir = 1 if side == -1 else -1

        # Back 72% full height, front 28% stepped cutaway down to 1.45m -> 0.55m for wide open camera sightlines!
        b.add_box(wx0, -1.20, 0.0, wx1, hd, wh, M[k_wall])
        b.add_box(wx0, -2.40, 0.0, wx1, -1.16, 1.55, M[k_wall])
        b.add_box(wx0, -hd, 0.0, wx1, -2.36, 0.42, M[k_trim])
        # Cutaway bevel cap trim (clean architectural diorama finish!)
        b.add_box(wx0 - 0.02, -1.24, wh - 0.18, wx1 + 0.02, hd + 0.02, wh + 0.04, M[k_trim])
        b.add_box(wx0 - 0.02, -2.44, 1.50, wx1 + 0.02, -1.16, 1.62, M[k_trim])
        # Interior wainscoting along side walls
        b.add_box(min(in_x, in_x + in_dir * 0.045), -2.35, 0.08, max(in_x, in_x + in_dir * 0.045), hd - wt, 0.92, M[k_trim])
        b.add_box(min(in_x, in_x + in_dir * 0.075), -2.35, 0.88, max(in_x, in_x + in_dir * 0.075), hd - wt, 0.98, M[k_trim])
        b.add_box(min(in_x, in_x + in_dir * 0.070), -2.35, 0.08, max(in_x, in_x + in_dir * 0.070), hd - wt, 0.22, M["wood_dark"])
        # Proud vertical timber corner columns at back corners
        b.add_box(min(in_x, in_x + in_dir * 0.14), hd - wt - 0.14, 0.08, max(in_x, in_x + in_dir * 0.14), hd - wt + 0.02, wh - 0.14, M[k_trim])

    # 4. Low Front Cutaway Edge Sill (-Y = -hd) with carved threshold gap at x in [-1.0, +1.0]
    b.add_box(-hw, -hd, 0.0, -1.05, -hd + 0.22, 0.30, M[k_trim])
    b.add_box(1.05, -hd, 0.0, hw, -hd + 0.22, 0.30, M[k_trim])
    b.add_box(-1.05, -hd, 0.0, 1.05, -hd + 0.20, 0.12, M["brass"])  # exit doorway threshold strip!

    # 5. Subtle SOUL Accent Crest Plaque centered high on Back Wall
    b.add_cbox(0.0, hd - wt - 0.05, wh - 0.42, 0.64, 0.08, 0.24, M[k_trim])
    b.add_cbox(0.0, hd - wt - 0.08, wh - 0.42, 0.44, 0.05, 0.14, M[k_accent])

    normalize_and_export_glb([b.build_object()], out_glb, center_xy=True, ground_z=True)
    return out_glb


# ==================== 2. DEEP-RELIEF FURNITURE & DECOR ====================
def build_int_fireplace():
    """Chunky brick indoor fireplace with recessed firepit, 3D logs, flickering `Fire_Flame` & 3 stockings!"""
    reset_scene()
    M = _get_interior_mats()
    mats = list(M.values())
    root = _new_empty("Int_Fireplace_Root")

    b = PixelMeshBuilder("Fireplace_Body", mats)
    # Stone hearth plinth jutting forward (-Y is front facing room!)
    b.add_box(-1.08, -0.68, 0.0, 1.08, 0.42, 0.16, M["stone_dark"])
    b.add_box(-1.02, -0.62, 0.14, 1.02, 0.40, 0.22, M["stone_light"])
    # Main brick surround leaving deep recessed firebox (x in [-0.52, +0.52], y in [-0.42, +0.18], z in [0.20, 1.18])
    b.add_box(-0.92, -0.44, 0.20, -0.52, 0.40, 1.48, M["brick_red"])
    b.add_box(0.52, -0.44, 0.20, 0.92, 0.40, 1.48, M["brick_red"])
    b.add_box(-0.92, 0.16, 0.20, 0.92, 0.40, 1.48, M["stone_dark"])  # soot-dark fireback
    b.add_box(-0.92, -0.44, 1.18, 0.92, 0.40, 1.48, M["brick_red"])
    # Chimney breast rising cleanly up wall to 3.65m
    b.add_box(-0.68, -0.26, 1.46, 0.68, 0.40, 3.62, M["brick_red"])
    # Raised staggered bricks (+0.025m relief)
    for k in range(8):
        zb = 0.35 + k * 0.38
        sx = -0.56 if k % 2 == 0 else 0.38
        if zb > 1.55:
            sx = -0.48 if k % 2 == 0 else 0.28
        b.add_box(sx, -0.47 if zb < 1.48 else -0.29, zb, sx + 0.24, -0.42 if zb < 1.48 else -0.24, zb + 0.13, M["brick_warm"])

    # Heavy carved wooden mantel shelf (+0.14m overhang)
    b.add_box(-1.06, -0.58, 1.46, 1.06, 0.42, 1.62, M["wood_dark"])
    b.add_box(-1.12, -0.62, 1.58, 1.12, 0.42, 1.68, M["wood_warm"])
    # Mantel evergreen garland + 2 brass candlesticks + framed portrait!
    b.add_box(-0.96, -0.58, 1.66, 0.96, -0.44, 1.78, M["pine_mid"])
    for cx in (-0.82, 0.82):
        b.add_cbox(cx, -0.44, 1.78, 0.14, 0.14, 0.22, M["brass"])
        b.add_cbox(cx, -0.44, 1.96, 0.07, 0.07, 0.18, M["paper"])
        b.add_cbox(cx, -0.44, 2.09, 0.05, 0.05, 0.09, M["fire_core"])
    # Small framed winter picture centered on chimney breast
    b.add_box(-0.36, -0.30, 1.92, 0.36, -0.24, 2.52, M["wood_dark"])
    b.add_box(-0.28, -0.32, 2.00, 0.28, -0.27, 2.44, M["plaster_blue"])
    b.add_box(-0.18, -0.33, 2.04, 0.18, -0.29, 2.34, M["pine_mid"])

    # 3 Hanging 3D Christmas Stockings on mantel edge!
    stock_mats = [M["ribbon_red"], M["soul_green"], M["ribbon_red"]]
    for idx, sx in enumerate((-0.44, 0.0, 0.44)):
        sm = stock_mats[idx]
        b.add_box(sx - 0.08, -0.64, 1.38, sx + 0.08, -0.54, 1.48, M["snow_bright"])  # white fur cuff
        b.add_box(sx - 0.07, -0.63, 1.12, sx + 0.07, -0.55, 1.39, sm)  # leg
        b.add_box(sx - 0.07, -0.63, 1.04, sx + 0.15, -0.55, 1.16, sm)  # toe!

    # Stacked 3D Firewood Logs inside firebox!
    b.add_rot_box(-0.16, -0.10, 0.29, 0.56, 0.14, 0.14, (0, 0, 18), M["wood_pine"])
    b.add_rot_box(0.14, -0.06, 0.30, 0.54, 0.14, 0.14, (0, 0, -22), M["wood_dark"])
    b.add_rot_box(0.0, -0.12, 0.40, 0.48, 0.13, 0.13, (0, 12, 6), M["wood_warm"])
    b.build_object(parent=root)

    # Independent flickering 3D Pixel Flame child (`Fire_Flame`) pivoted at log base!
    fb = PixelMeshBuilder("Fire_Flame", mats)
    fb.add_cbox(0.0, 0.0, 0.18, 0.42, 0.24, 0.36, M["fire_outer"])
    fb.add_cbox(-0.14, -0.04, 0.24, 0.18, 0.18, 0.34, M["fire_outer"])
    fb.add_cbox(0.15, -0.02, 0.22, 0.16, 0.16, 0.30, M["fire_outer"])
    fb.add_cbox(0.0, -0.04, 0.22, 0.24, 0.18, 0.42, M["fire_core"])
    fb.add_cbox(0.04, -0.02, 0.46, 0.12, 0.12, 0.16, M["fire_core"])
    fb.build_object(location=(0.0, -0.10, 0.38), parent=root)

    out = os.path.join(INT_DIR, "int_fireplace.glb")
    normalize_and_export_glb([root], out)
    return out


def build_int_bakery_counter():
    """Kindness timber bakery counter with glass showcase & 3D gingerbread/cakes."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Bakery_Counter", list(M.values()))
    # Base wooden counter cabinet (2.6m wide x 0.85m deep x 0.96m high)
    b.add_box(-1.30, -0.42, 0.0, 1.30, 0.42, 0.92, M["wood_warm"])
    b.add_box(-1.34, -0.46, 0.0, 1.34, 0.46, 0.12, M["wood_dark"])
    # Recessed decorative front cabinet panels + brass pulls
    for px in (-0.82, 0.0, 0.82):
        b.add_box(px - 0.34, -0.45, 0.18, px + 0.34, -0.40, 0.80, M["wood_dark"])
        b.add_box(px - 0.28, -0.465, 0.24, px + 0.28, -0.42, 0.74, M["wood_light"])
        b.add_cbox(px, -0.48, 0.56, 0.08, 0.04, 0.08, M["brass"])
    # Thick overhanging cream countertop
    b.add_box(-1.38, -0.48, 0.90, 1.38, 0.48, 1.00, M["plaster_cream"])
    # Glass pastry display case on left half with wooden frame + tiered 3D baked treats!
    b.add_box(-1.22, -0.38, 0.99, 0.12, 0.36, 1.04, M["wood_dark"])
    for gx in (-1.20, 0.10):
        for gy in (-0.36, 0.34):
            b.add_box(gx - 0.03, gy - 0.03, 1.02, gx + 0.03, gy + 0.03, 1.54, M["wood_dark"])
    b.add_box(-1.22, -0.38, 1.50, 0.12, 0.36, 1.56, M["wood_dark"])
    # Wooden tray + Frosted Christmas Cake + Gingerbread men/cookies!
    b.add_box(-1.05, -0.24, 1.04, -0.52, 0.22, 1.08, M["wood_light"])
    b.add_cbox(-0.78, 0.0, 1.18, 0.36, 0.36, 0.22, M["ginger"])
    b.add_cbox(-0.78, 0.0, 1.30, 0.38, 0.38, 0.06, M["cake_frost"])
    b.add_cbox(-0.78, 0.0, 1.36, 0.10, 0.10, 0.08, M["berry_red"])
    for gx in (-0.36, -0.16, 0.0):
        b.add_cbox(gx, -0.08, 1.10, 0.14, 0.14, 0.10, M["ginger"])
        b.add_cbox(gx, -0.08, 1.16, 0.12, 0.12, 0.03, M["cake_frost"])
    # Right side: Vintage brass cash register & warm pastry basket
    b.add_box(0.45, -0.22, 0.99, 0.92, 0.24, 1.30, M["brass"])
    b.add_box(0.50, -0.26, 1.04, 0.87, -0.18, 1.24, M["wood_dark"])
    b.add_box(1.00, -0.20, 0.99, 1.28, 0.20, 1.16, M["wood_light"])
    b.add_cbox(1.14, 0.0, 1.18, 0.20, 0.28, 0.12, M["ginger"])
    out = os.path.join(INT_DIR, "int_bakery_counter.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_tea_table():
    """Kindness interactive round wood table with copper cinnamon teapot, steaming cups & cookie plate!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Tea_Table", list(M.values()))
    # 4 separate sturdy timber legs + apron frame + thick round/octagonal tabletop (h = 0.78m)
    for sx in (-0.42, 0.42):
        for sy in (-0.42, 0.42):
            b.add_box(sx - 0.055, sy - 0.055, 0.0, sx + 0.055, sy + 0.055, 0.72, M["wood_dark"])
    b.add_box(-0.44, -0.44, 0.60, 0.44, 0.44, 0.72, M["wood_warm"])
    b.add_cylinder_blocky(0, 0, 0.71, 0.79, 0.74, 0.74, 8, M["wood_light"])
    # Cozy woven red table runner (+0.018m proud!)
    b.add_box(-0.22, -0.64, 0.785, 0.22, 0.64, 0.81, M["rug_warm"])
    # Interactive Copper Cinnamon Teapot centered on table!
    b.add_cbox(-0.08, 0.0, 0.93, 0.26, 0.26, 0.24, M["copper"])
    b.add_cbox(-0.08, 0.0, 1.07, 0.16, 0.16, 0.06, M["brass"])
    b.add_cbox(-0.08, 0.0, 1.12, 0.06, 0.06, 0.06, M["brass"])
    b.add_rot_box(-0.24, 0.0, 0.96, 0.14, 0.06, 0.06, (0, -32, 0), M["copper"])
    b.add_cbox(0.08, 0.0, 0.94, 0.08, 0.05, 0.16, M["copper"])
    # 2 Warm Porcelain Tea Mugs + Plate of Gingerbread Cookies!
    for mx, my in ((0.30, -0.18), (0.24, 0.24)):
        b.add_cbox(mx, my, 0.87, 0.11, 0.11, 0.13, M["cake_frost"])
        b.add_cbox(mx, my, 0.92, 0.08, 0.08, 0.03, M["ginger"])  # hot tea inside
    b.add_cylinder_blocky(-0.22, -0.34, 0.80, 0.83, 0.18, 0.18, 8, M["cake_frost"])
    b.add_cbox(-0.26, -0.36, 0.86, 0.09, 0.09, 0.05, M["ginger"])
    b.add_cbox(-0.16, -0.31, 0.86, 0.09, 0.09, 0.05, M["ginger"])
    out = os.path.join(INT_DIR, "int_tea_table.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_wood_chair():
    """Blocky-pixel timber dining chair with 4 legs, cushion & open slatted backrest."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Wood_Chair", list(M.values()))
    for sx in (-0.22, 0.22):
        for sy in (-0.22, 0.22):
            b.add_box(sx - 0.04, sy - 0.04, 0.0, sx + 0.04, sy + 0.04, 0.46, M["wood_dark"])
    # Side stretchers
    b.add_box(-0.22, -0.22, 0.16, -0.18, 0.22, 0.21, M["wood_dark"])
    b.add_box(0.18, -0.22, 0.16, 0.22, 0.22, 0.21, M["wood_dark"])
    # Seat & plush cushion
    b.add_box(-0.28, -0.27, 0.44, 0.28, 0.27, 0.51, M["wood_warm"])
    b.add_box(-0.24, -0.23, 0.50, 0.24, 0.22, 0.56, M["rug_warm"])
    # Backrest posts (+Y back) & 3 spaced horizontal slats (real air gaps!)
    for sx in (-0.22, 0.22):
        b.add_box(sx - 0.04, 0.20, 0.48, sx + 0.04, 0.28, 1.06, M["wood_dark"])
    for sz in (0.64, 0.80, 0.96):
        b.add_box(-0.22, 0.21, sz, 0.22, 0.27, sz + 0.08, M["wood_warm"])
    out = os.path.join(INT_DIR, "int_wood_chair.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_shelf_bakery():
    """Tall rustic bakery wall shelf stocked with flour jars, cinnamon loaves & copper pans."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Shelf_Bakery", list(M.values()))
    # Side uprights, back panel & 4 shelves (1.5m wide x 0.46m deep x 2.05m tall)
    b.add_box(-0.74, -0.22, 0.0, -0.64, 0.22, 2.04, M["wood_dark"])
    b.add_box(0.64, -0.22, 0.0, 0.74, 0.22, 2.04, M["wood_dark"])
    b.add_box(-0.72, 0.16, 0.04, 0.72, 0.23, 2.02, M["wood_warm"])
    for sz in (0.14, 0.72, 1.30, 1.88):
        b.add_box(-0.76, -0.24, sz, 0.76, 0.24, sz + 0.07, M["wood_light"])
    # Jars, loaves & canisters sitting solidly ON shelves!
    for jx, jm in ((-0.44, M["cake_frost"]), (-0.16, M["ribbon_red"]), (0.14, M["soul_green"]), (0.42, M["copper"])):
        b.add_cbox(jx, -0.02, 0.92, 0.18, 0.18, 0.26, jm)
        b.add_cbox(jx, -0.02, 1.07, 0.12, 0.12, 0.05, M["wood_dark"])
    for lx in (-0.38, 0.0, 0.38):
        b.add_cbox(lx, -0.02, 1.46, 0.26, 0.18, 0.18, M["ginger"])
    b.add_cbox(-0.34, -0.02, 0.34, 0.34, 0.24, 0.26, M["wood_dark"])
    b.add_cbox(0.28, -0.02, 0.34, 0.36, 0.24, 0.26, M["copper"])
    out = os.path.join(INT_DIR, "int_shelf_bakery.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_grandfather_clock():
    """Patience's carved walnut Heirloom Grandfather Clock (2.55m tall) with live swinging `Clock_Pendulum`!"""
    reset_scene()
    M = _get_interior_mats()
    mats = list(M.values())
    root = _new_empty("Int_Grandfather_Clock_Root")

    b = PixelMeshBuilder("Clock_Cabinet", mats)
    # Stepped carved plinth base
    b.add_box(-0.44, -0.34, 0.0, 0.44, 0.34, 0.24, M["wood_dark"])
    b.add_box(-0.38, -0.30, 0.22, 0.38, 0.30, 0.62, M["wood_warm"])
    b.add_box(-0.32, -0.32, 0.28, 0.32, -0.27, 0.56, M["wood_dark"])
    # Waist housing with recessed pendulum chamber (open front!)
    b.add_box(-0.34, -0.26, 0.62, -0.24, 0.26, 1.66, M["wood_dark"])
    b.add_box(0.24, -0.26, 0.62, 0.34, 0.26, 1.66, M["wood_dark"])
    b.add_box(-0.34, 0.06, 0.62, 0.34, 0.26, 1.66, M["stone_dark"])  # deep chamber back
    # Brass frame trim around pendulum chamber
    b.add_box(-0.26, -0.28, 0.64, 0.26, -0.23, 0.69, M["brass"])
    b.add_box(-0.26, -0.28, 1.62, 0.26, -0.23, 1.67, M["brass"])
    # Upper Hood housing the illuminated 3:00 Clock Dial!
    b.add_box(-0.42, -0.32, 1.66, 0.42, 0.30, 2.34, M["wood_dark"])
    b.add_cbox(0.0, -0.33, 2.00, 0.62, 0.06, 0.62, M["brass"])
    b.add_cbox(0.0, -0.355, 2.00, 0.52, 0.04, 0.52, M["wood_dark"], front_mat=M["clock_face"], front_full_uv=True)
    # Ornate stepped crown & brass spire finial
    b.add_box(-0.48, -0.36, 2.32, 0.48, 0.34, 2.44, M["wood_warm"])
    b.add_box(-0.30, -0.24, 2.42, 0.30, 0.24, 2.54, M["wood_dark"])
    b.add_cbox(0.0, 0.0, 2.62, 0.12, 0.12, 0.18, M["brass"])
    b.build_object(parent=root)

    # Independent swinging `Clock_Pendulum` pivoted cleanly at top of pendulum chamber (z = 1.60)!
    pb = PixelMeshBuilder("Clock_Pendulum", mats)
    pb.add_box(-0.025, -0.025, -0.74, 0.025, 0.025, 0.0, M["brass"])
    pb.add_cbox(0.0, -0.01, -0.76, 0.22, 0.06, 0.22, M["brass"])
    pb.add_cbox(0.0, -0.045, -0.76, 0.10, 0.025, 0.10, M["bulb_cyan"])
    pb.build_object(location=(0.0, -0.10, 1.60), parent=root)

    out = os.path.join(INT_DIR, "int_grandfather_clock.glb")
    normalize_and_export_glb([root], out)
    return out


def build_int_study_desk():
    """Patience's walnut writing desk with glowing brass candlestick, Handwritten Note & pastel books."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Study_Desk", list(M.values()))
    # 4 legs + side drawer pedestal + overhanging tabletop (1.68m x 0.84m x 0.78m)
    for sx in (-0.76, 0.76):
        for sy in (-0.34, 0.34):
            b.add_box(sx - 0.055, sy - 0.055, 0.0, sx + 0.055, sy + 0.055, 0.72, M["wood_dark"])
    # Right-side 3-drawer cabinet block
    b.add_box(0.28, -0.34, 0.12, 0.76, 0.34, 0.72, M["wood_warm"])
    for dz in (0.20, 0.38, 0.56):
        b.add_box(0.32, -0.365, dz, 0.72, -0.32, dz + 0.13, M["wood_dark"])
        b.add_cbox(0.52, -0.38, dz + 0.065, 0.10, 0.03, 0.04, M["brass"])
    b.add_box(-0.76, -0.34, 0.60, 0.30, 0.34, 0.72, M["wood_warm"])
    b.add_box(-0.84, -0.42, 0.71, 0.84, 0.42, 0.79, M["wood_dark"])
    # Tabletop Props seated cleanly at z = 0.79m:
    # 1) Brass Candlestick with warm glowing flame (left)
    b.add_cbox(-0.56, -0.06, 0.82, 0.16, 0.16, 0.06, M["brass"])
    b.add_cbox(-0.56, -0.06, 0.96, 0.06, 0.06, 0.24, M["paper"])
    b.add_cbox(-0.56, -0.06, 1.12, 0.06, 0.06, 0.10, M["fire_core"])
    # 2) Quiet Handwritten Note + inkwell (center!)
    b.add_rot_box(-0.04, -0.04, 0.805, 0.38, 0.28, 0.025, (0, 0, -6), M["paper"])
    b.add_cbox(-0.04, -0.04, 0.822, 0.22, 0.03, 0.015, M["stone_dark"])
    b.add_cbox(-0.04, -0.10, 0.822, 0.18, 0.03, 0.015, M["stone_dark"])
    b.add_cbox(0.24, 0.12, 0.84, 0.09, 0.09, 0.10, M["stone_dark"])
    # 3) Neat Pastel Book Stack (right)
    b.add_box(0.40, -0.18, 0.79, 0.72, 0.16, 0.86, M["soul_cyan"])
    b.add_rot_box(0.55, -0.01, 0.895, 0.28, 0.30, 0.07, (0, 0, 8), M["ribbon_red"])
    out = os.path.join(INT_DIR, "int_study_desk.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_cozy_bed():
    """Carved wooden bed with tall headboard/footboard, thick mattress, folded plaid quilt & 2 pillows!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Cozy_Bed", list(M.values()))
    # Bed dimensions: 1.38m wide x 2.10m long (headboard at +Y = +1.05, footboard at -Y = -1.05)
    for sx in (-0.66, 0.66):
        b.add_box(sx - 0.06, 0.94, 0.0, sx + 0.06, 1.06, 1.24, M["wood_dark"])  # tall head posts
        b.add_box(sx - 0.06, -1.06, 0.0, sx + 0.06, -0.94, 0.78, M["wood_dark"])  # foot posts
    b.add_box(-0.66, 0.96, 0.26, 0.66, 1.04, 1.12, M["wood_warm"])  # headboard panel
    b.add_box(-0.66, -1.04, 0.26, 0.66, -0.96, 0.70, M["wood_warm"])  # footboard panel
    b.add_box(-0.68, -1.02, 0.22, 0.68, 1.02, 0.42, M["wood_dark"])  # bed frame rail
    # Thick Cream Mattress
    b.add_box(-0.62, -0.96, 0.40, 0.62, 0.96, 0.62, M["cake_frost"])
    # Plaid Cyan Winter Quilt draping over lower 72% with thick overhanging fold lip!
    b.add_box(-0.66, -0.98, 0.36, 0.66, 0.42, 0.68, M["quilt_cyan"])
    b.add_box(-0.67, 0.24, 0.64, 0.67, 0.48, 0.73, M["sofa_cream"])  # folded quilt trim
    # 2 Chunky 3D Pillows leaning against headboard!
    b.add_rot_box(-0.30, 0.74, 0.74, 0.50, 0.30, 0.18, (18, 0, -4), M["sofa_cream"])
    b.add_rot_box(0.30, 0.74, 0.74, 0.50, 0.30, 0.18, (18, 0, 5), M["sofa_cream"])
    out = os.path.join(INT_DIR, "int_cozy_bed.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_reading_bench():
    """Quiet cushioned wooden window bench with slatted lower shelf & folded winter blanket."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Reading_Bench", list(M.values()))
    for sx in (-0.64, 0.64):
        for sy in (-0.24, 0.24):
            b.add_box(sx - 0.05, sy - 0.05, 0.0, sx + 0.05, sy + 0.05, 0.46, M["wood_dark"])
    b.add_box(-0.66, -0.22, 0.16, 0.66, 0.22, 0.22, M["wood_warm"])
    b.add_box(-0.72, -0.28, 0.44, 0.72, 0.28, 0.52, M["wood_warm"])
    b.add_box(-0.66, -0.24, 0.51, 0.66, 0.24, 0.60, M["rug_cool"])
    b.add_rot_box(0.42, 0.0, 0.64, 0.36, 0.44, 0.10, (0, 0, 10), M["sofa_cream"])
    out = os.path.join(INT_DIR, "int_reading_bench.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_studio_easel():
    """Bravery's large studio A-frame easel holding a glowing blocky-pixel painting of the Christmas Gate!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Studio_Easel", list(M.values()))
    # Sturdy A-frame timber legs (reclined cleanly at 10 deg)
    b.add_rot_box(-0.46, -0.14, 1.05, 0.09, 0.09, 2.15, (10, 6, 0), M["wood_warm"])
    b.add_rot_box(0.46, -0.14, 1.05, 0.09, 0.09, 2.15, (10, -6, 0), M["wood_warm"])
    b.add_rot_box(0.0, 0.48, 0.98, 0.09, 0.09, 2.02, (-18, 0, 0), M["wood_dark"])
    # Horizontal canvas ledge + paint cup
    b.add_box(-0.68, -0.28, 0.88, 0.68, -0.06, 0.98, M["wood_dark"])
    # Large Framed Canvas painting depicting the Northern Christmas Gate + Warm Golden Glow!
    b.add_rot_box(0.0, -0.06, 1.46, 1.28, 0.08, 1.04, (10, 0, 0), M["wood_dark"])  # wooden frame
    b.add_rot_box(0.0, -0.10, 1.46, 1.12, 0.05, 0.88, (10, 0, 0), M["night_glass"])  # starry night sky canvas
    # Painted snow ground, stone pillars, evergreen arch, warm golden portal & moon (+0.025m crisp relief!)
    b.add_rot_box(0.0, -0.125, 1.12, 1.10, 0.03, 0.18, (10, 0, 0), M["snow"])
    b.add_rot_box(-0.30, -0.13, 1.40, 0.14, 0.03, 0.44, (10, 0, 0), M["stone_light"])
    b.add_rot_box(0.30, -0.13, 1.40, 0.14, 0.03, 0.44, (10, 0, 0), M["stone_light"])
    b.add_rot_box(0.0, -0.13, 1.65, 0.74, 0.03, 0.11, (10, 0, 0), M["pine_mid"])
    b.add_rot_box(0.0, -0.138, 1.66, 0.16, 0.03, 0.10, (10, 0, 0), M["ribbon_red"])
    b.add_rot_box(0.0, -0.128, 1.38, 0.40, 0.03, 0.36, (10, 0, 0), M["ribbon_gold"])
    b.add_rot_box(0.34, -0.132, 1.76, 0.16, 0.03, 0.16, (10, 0, 0), M["moon_glow"])
    out = os.path.join(INT_DIR, "int_studio_easel.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_art_table():
    """Bravery's paint-splattered artist desk with paint jars, wooden palette, brush cup & glowing desk lamp."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Art_Table", list(M.values()))
    for sx in (-0.70, 0.70):
        for sy in (-0.34, 0.34):
            b.add_box(sx - 0.055, sy - 0.055, 0.0, sx + 0.055, sy + 0.055, 0.74, M["wood_dark"])
    b.add_box(-0.78, -0.40, 0.72, 0.78, 0.40, 0.80, M["wood_light"])
    # Colorful paint jars + brush jar + sketchbook + warm brass desk lamp!
    for idx, (jx, jm) in enumerate(((-0.56, M["ribbon_red"]), (-0.42, M["soul_orange"]), (-0.28, M["soul_cyan"]), (-0.14, M["soul_green"]))):
        b.add_cbox(jx, 0.12, 0.88, 0.10, 0.10, 0.15, jm)
        b.add_cbox(jx, 0.12, 0.97, 0.08, 0.08, 0.03, M["wood_dark"])
    b.add_rot_box(-0.18, -0.14, 0.82, 0.36, 0.26, 0.035, (0, 0, 12), M["paper"])
    b.add_cbox(0.18, -0.12, 0.88, 0.11, 0.11, 0.16, M["copper"])
    b.add_rot_box(0.16, -0.12, 1.02, 0.03, 0.03, 0.24, (14, 8, 0), M["wood_warm"])
    b.add_rot_box(0.21, -0.10, 1.01, 0.03, 0.03, 0.22, (-10, -12, 0), M["soul_orange"])
    # Warm Desk Lamp on right side
    b.add_cbox(0.54, 0.06, 0.83, 0.20, 0.20, 0.06, M["brass"])
    b.add_cbox(0.54, 0.06, 1.02, 0.05, 0.05, 0.36, M["brass"])
    b.add_cbox(0.54, 0.06, 1.24, 0.26, 0.26, 0.20, M["shade_warm"])
    out = os.path.join(INT_DIR, "int_art_table.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_canvas_rack():
    """Wooden studio rack holding 4 multi-sized colorful framed winter canvases."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Canvas_Rack", list(M.values()))
    b.add_box(-0.62, -0.28, 0.0, 0.62, 0.28, 0.12, M["wood_dark"])
    for rx in (-0.56, 0.56):
        b.add_box(rx - 0.05, 0.16, 0.10, rx + 0.05, 0.26, 0.92, M["wood_dark"])
    b.add_box(-0.56, 0.18, 0.82, 0.56, 0.25, 0.90, M["wood_warm"])
    canvases = [
        (-0.34, 0.0, 0.56, 0.72, M["soul_orange"]),
        (-0.04, -0.06, 0.62, 0.86, M["soul_cyan"]),
        (0.28, 0.02, 0.54, 0.68, M["ribbon_red"]),
    ]
    for cx, cy, cw, ch, cm in canvases:
        b.add_rot_box(cx, cy, 0.12 + ch * 0.5, cw, 0.06, ch, (8, 0, 0), M["wood_warm"])
        b.add_rot_box(cx, cy - 0.032, 0.12 + ch * 0.5, cw - 0.10, 0.03, ch - 0.10, (8, 0, 0), cm)
    out = os.path.join(INT_DIR, "int_canvas_rack.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_cozy_sofa():
    """Plush 2-seater winter sofa with wood bun feet, thick armrests, split cushions & 2 angled throw pillows!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Cozy_Sofa", list(M.values()))
    for sx in (-0.82, 0.82):
        for sy in (-0.36, 0.36):
            b.add_box(sx - 0.07, sy - 0.07, 0.0, sx + 0.07, sy + 0.07, 0.16, M["wood_dark"])
    b.add_box(-0.92, -0.44, 0.14, 0.92, 0.44, 0.42, M["sofa_orange"])
    # Thick rolled blocky armrests
    b.add_box(-0.98, -0.46, 0.38, -0.72, 0.46, 0.74, M["sofa_orange"])
    b.add_box(0.72, -0.46, 0.38, 0.98, 0.46, 0.74, M["sofa_orange"])
    # Plush tall backrest (+Y)
    b.add_box(-0.88, 0.18, 0.40, 0.88, 0.46, 1.06, M["sofa_orange"])
    # 2 Split seat cushions (+0.04m plump)
    b.add_box(-0.70, -0.46, 0.40, -0.02, 0.22, 0.56, M["sofa_cream"])
    b.add_box(0.02, -0.46, 0.40, 0.70, 0.22, 0.56, M["sofa_cream"])
    # 2 Angled decorative throw pillows!
    b.add_rot_box(-0.54, 0.06, 0.72, 0.32, 0.16, 0.32, (-14, 0, 18), M["rug_warm"])
    b.add_rot_box(0.54, 0.08, 0.72, 0.30, 0.16, 0.30, (-12, 0, -22), M["quilt_cyan"])
    out = os.path.join(INT_DIR, "int_cozy_sofa.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_grand_bookshelf():
    """Perseverance's tall 4-shelf walnut/plum bookcase packed with 30+ individual 3D books + Crimson Red Book!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Grand_Bookshelf", list(M.values()))
    rng = random.Random(77)

    # Tall carved timber bookcase (1.84m wide x 0.48m deep x 2.38m tall)
    b.add_box(-0.92, -0.24, 0.0, 0.92, 0.24, 0.16, M["wood_dark"])
    b.add_box(-0.90, -0.22, 0.14, -0.78, 0.22, 2.30, M["wood_plum"])
    b.add_box(0.78, -0.22, 0.14, 0.90, 0.22, 2.30, M["wood_plum"])
    b.add_box(-0.86, 0.16, 0.14, 0.86, 0.24, 2.30, M["wood_dark"])
    b.add_box(-0.96, -0.28, 2.26, 0.96, 0.26, 2.40, M["wood_dark"])  # crown cornice

    shelf_zs = [0.16, 0.68, 1.20, 1.72]
    book_mats = [M["ribbon_red"], M["soul_purple"], M["soul_cyan"], M["soul_green"], M["wood_warm"], M["soul_orange"], M["curtain_blue"], M["rug_warm"]]

    for s_idx, sz in enumerate(shelf_zs):
        b.add_box(-0.82, -0.22, sz, 0.82, 0.20, sz + 0.06, M["wood_warm"])
        cur_x = -0.74
        b_idx = 0
        while cur_x < 0.64:
            # Leave a hero spotlight spot on shelf 2 (s_idx == 2) for the Interactive Crimson Red Book!
            if s_idx == 2 and -0.10 <= cur_x <= 0.18:
                b.add_box(-0.04, -0.21, sz + 0.06, 0.14, 0.12, sz + 0.44, M["ribbon_red"])
                b.add_box(-0.05, -0.225, sz + 0.12, 0.15, -0.18, sz + 0.17, M["brass"])
                b.add_box(-0.05, -0.225, sz + 0.34, 0.15, -0.18, sz + 0.39, M["brass"])
                cur_x = 0.22
                continue
            bw = rng.uniform(0.075, 0.125)
            bh = rng.uniform(0.28, 0.41)
            bd = rng.uniform(0.24, 0.30)
            tilt = rng.uniform(-10, 10) if (b_idx % 4 == 3) else 0.0
            bm = book_mats[(s_idx * 5 + b_idx * 3) % len(book_mats)]
            cx = cur_x + bw * 0.5
            b.add_rot_box(cx, 0.14 - bd * 0.5, sz + 0.06 + bh * 0.5, bw, bd, bh, (0, tilt, 0), bm)
            cur_x += bw + rng.uniform(0.012, 0.032)
            b_idx += 1

    # Small glowing Snow Globe & Parchment Scroll resting on top crown!
    b.add_cbox(-0.46, 0.0, 2.46, 0.20, 0.20, 0.10, M["wood_dark"])
    b.add_cbox(-0.46, 0.0, 2.60, 0.22, 0.22, 0.22, M["glass_case"])
    b.add_rot_box(0.42, 0.0, 2.46, 0.34, 0.10, 0.10, (0, 0, 14), M["paper"])
    out = os.path.join(INT_DIR, "int_grand_bookshelf.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_library_desk():
    """Perseverance's scholarly desk topped with Open Winter Journal, brass candlestick & mini gramophone!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Library_Desk", list(M.values()))
    for sx in (-0.80, 0.80):
        for sy in (-0.36, 0.36):
            b.add_box(sx - 0.06, sy - 0.06, 0.0, sx + 0.06, sy + 0.06, 0.74, M["wood_dark"])
    b.add_box(-0.80, -0.36, 0.14, -0.34, 0.36, 0.72, M["wood_plum"])
    b.add_box(0.34, -0.36, 0.14, 0.80, 0.36, 0.72, M["wood_plum"])
    for side in (-1, 1):
        px = side * 0.57
        for dz in (0.24, 0.48):
            b.add_box(px - 0.18, -0.385, dz, px + 0.18, -0.34, dz + 0.16, M["wood_dark"])
            b.add_cbox(px, -0.40, dz + 0.08, 0.08, 0.03, 0.04, M["brass"])
    b.add_box(-0.88, -0.44, 0.72, 0.88, 0.44, 0.80, M["wood_dark"])
    # 1) Candlestick (left)
    b.add_cbox(-0.58, 0.08, 0.83, 0.16, 0.16, 0.06, M["brass"])
    b.add_cbox(-0.58, 0.08, 0.97, 0.06, 0.06, 0.24, M["paper"])
    b.add_cbox(-0.58, 0.08, 1.13, 0.06, 0.06, 0.10, M["fire_core"])
    # 2) Open Winter Journal Pages with ribbon bookmark (center!)
    b.add_box(-0.26, -0.18, 0.80, 0.24, 0.16, 0.84, M["ribbon_red"])
    b.add_box(-0.24, -0.15, 0.835, -0.02, 0.13, 0.865, M["paper"])
    b.add_box(0.02, -0.15, 0.835, 0.22, 0.13, 0.865, M["paper"])
    b.add_box(-0.02, -0.22, 0.835, 0.02, 0.14, 0.87, M["ribbon_gold"])
    # 3) Antique Mini Brass Gramophone (right)
    b.add_cbox(0.56, 0.04, 0.89, 0.28, 0.28, 0.18, M["wood_warm"])
    b.add_cbox(0.56, 0.04, 1.00, 0.22, 0.22, 0.04, M["coal"])
    b.add_rot_box(0.56, 0.10, 1.14, 0.07, 0.07, 0.24, (24, 0, 0), M["brass"])
    b.add_rot_box(0.56, -0.02, 1.24, 0.24, 0.20, 0.24, (26, 0, 0), M["brass"])
    out = os.path.join(INT_DIR, "int_library_desk.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_window_curtain():
    """Recessed moonlit snowy window with open 4-bar wood frame, starry night glass, mullions, rod & 3D curtains!"""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Window_Curtain", list(M.values()))
    # 4 Separate Outer Window Frame Bars leaving center OPEN so recessed night glass shines through!
    b.add_box(-0.82, -0.14, 0.0, -0.68, 0.08, 1.56, M["wood_dark"])   # Left jamb
    b.add_box(0.68, -0.14, 0.0, 0.82, 0.08, 1.56, M["wood_dark"])     # Right jamb
    b.add_box(-0.82, -0.14, 0.0, 0.82, 0.08, 0.14, M["wood_dark"])    # Bottom frame
    b.add_box(-0.82, -0.14, 1.42, 0.82, 0.08, 1.56, M["wood_dark"])   # Top header
    # Recessed Moonlit Night Sky Glass Plane cleanly in front of room wall (ZERO wall burial!)
    b.add_box(-0.70, -0.08, 0.12, 0.70, 0.02, 1.44, M["night_glass"])
    # Snow bank on outer ledge + glowing pixel Moon & 3 pixel stars visible through glass!
    b.add_box(-0.68, -0.105, 0.13, 0.68, -0.05, 0.27, M["snow_bright"])
    b.add_cbox(0.32, -0.095, 1.12, 0.24, 0.025, 0.24, M["moon_glow"])
    for sx, sz in ((-0.42, 1.20), (-0.18, 0.98), (-0.48, 0.62)):
        b.add_cbox(sx, -0.095, sz, 0.06, 0.02, 0.06, M["snow_bright"])
    # Crisp 3D wooden mullions proud of glass!
    b.add_box(-0.04, -0.13, 0.12, 0.04, -0.05, 1.44, M["wood_dark"])
    b.add_box(-0.70, -0.13, 0.74, 0.70, -0.05, 0.82, M["wood_dark"])
    # Proud interior windowsill
    b.add_box(-0.92, -0.22, -0.04, 0.92, 0.08, 0.08, M["wood_warm"])
    # Wooden Curtain Rod with brass finials (+0.18m proud!)
    b.add_box(-1.12, -0.22, 1.58, 1.12, -0.14, 1.66, M["wood_warm"])
    for fx in (-1.16, 1.16):
        b.add_cbox(fx, -0.18, 1.62, 0.11, 0.11, 0.11, M["brass"])
    # 3D Sculpted Pleated Fabric Curtains flanking both sides!
    for side in (-1, 1):
        cx = side * 0.84
        b.add_box(cx - 0.22, -0.24, -0.08, cx + 0.22, -0.10, 1.62, M["curtain_blue"])
        b.add_box(cx - 0.12, -0.27, -0.08, cx + 0.12, -0.16, 1.62, M["curtain_blue"])
        b.add_box(cx - 0.24, -0.28, 0.56, cx + 0.24, -0.12, 0.64, M["ribbon_gold"])  # tieback!
    out = os.path.join(INT_DIR, "int_window_curtain.glb")
    normalize_and_export_glb([b.build_object()], out, center_xy=True, ground_z=True)
    return out


def build_int_mini_tree():
    """Potted indoor mini Christmas tree (1.72m tall) with ornaments, fairy lights & golden star."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Mini_Tree", list(M.values()))
    # Terracotta planter pot + soil + trunk
    b.add_box(-0.26, -0.26, 0.0, 0.26, 0.26, 0.34, M["brick_warm"])
    b.add_box(-0.30, -0.30, 0.30, 0.30, 0.30, 0.38, M["brick_red"])
    b.add_box(-0.10, -0.10, 0.34, 0.10, 0.10, 0.62, M["wood_pine"])
    # 4 Staggered Voxel Pine Tiers + bright ornaments & fairy bulbs
    tiers = [(0.52, 0.52, 0.30, 0), (0.78, 0.42, 0.28, 22), (1.04, 0.32, 0.26, -18), (1.28, 0.20, 0.24, 15)]
    for idx, (tz, r, h, yaw) in enumerate(tiers):
        b.add_rot_box(0, 0, tz + h * 0.5, r * 1.8, r * 1.4, h, (0, 0, yaw), M["pine_mid"] if idx % 2 == 0 else M["pine_deep"])
        b.add_rot_box(0, 0, tz + h * 0.52, r * 1.4, r * 1.8, h * 0.88, (0, 0, yaw + 45), M["pine_bright"])
        for k in range(4):
            ang = math.radians(yaw + k * 90 + idx * 35)
            ox, oy = math.cos(ang) * r * 0.96, math.sin(ang) * r * 0.96
            om = M["bulb_gold"] if (k + idx) % 2 == 0 else M["ribbon_red"]
            b.add_cbox(ox, oy, tz + 0.12, 0.10, 0.10, 0.10, om)
    b.add_cbox(0, 0, 1.62, 0.20, 0.08, 0.20, M["bulb_gold"])
    b.add_cbox(0, 0, 1.62, 0.08, 0.20, 0.20, M["bulb_gold"])
    out = os.path.join(INT_DIR, "int_mini_tree.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def build_int_floor_lamp():
    """Tall brass standing floor lamp (1.98m) with weighted base & warm glowing shade."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Floor_Lamp", list(M.values()))
    b.add_box(-0.22, -0.22, 0.0, 0.22, 0.22, 0.07, M["brass"])
    b.add_box(-0.14, -0.14, 0.06, 0.14, 0.14, 0.14, M["wood_dark"])
    b.add_box(-0.045, -0.045, 0.12, 0.045, 0.045, 1.62, M["brass"])
    b.add_box(-0.08, -0.08, 0.92, 0.08, 0.08, 1.00, M["brass"])
    # Warm pleated glowing lamp shade
    b.add_box(-0.28, -0.28, 1.54, 0.28, 0.28, 1.76, M["shade_warm"])
    b.add_box(-0.22, -0.22, 1.74, 0.22, 0.22, 1.94, M["shade_warm"])
    b.add_box(-0.29, -0.29, 1.54, 0.29, 0.29, 1.58, M["brass"])
    b.add_cbox(0.0, 0.0, 1.98, 0.08, 0.08, 0.08, M["brass"])
    out = os.path.join(INT_DIR, "int_floor_lamp.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


def _build_rug(name, out_glb, k_main, k_border, k_inner):
    """3-Layer raised woven indoor rug (2.6m x 1.8m, 0.028m thick — ZERO Z-fighting on floorboards!)."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder(name, list(M.values()))
    b.add_box(-1.30, -0.90, 0.0, 1.30, 0.90, 0.020, M[k_border])
    b.add_box(-1.14, -0.74, 0.016, 1.14, 0.74, 0.028, M[k_main])
    b.add_box(-0.78, -0.44, 0.024, 0.78, 0.44, 0.034, M[k_inner])
    # Tassel fringes along left & right edges
    for ty in (-0.76, -0.50, -0.24, 0.02, 0.28, 0.54, 0.76):
        b.add_box(-1.40, ty - 0.04, 0.0, -1.28, ty + 0.04, 0.018, M["sofa_cream"])
        b.add_box(1.28, ty - 0.04, 0.0, 1.40, ty + 0.04, 0.018, M["sofa_cream"])
    normalize_and_export_glb([b.build_object()], out_glb)
    return out_glb


def build_int_exit_mat():
    """South cutaway welcome doormat with woven border & warm brass threshold marker."""
    reset_scene()
    M = _get_interior_mats()
    b = PixelMeshBuilder("Int_Exit_Mat", list(M.values()))
    b.add_box(-0.78, -0.42, 0.0, 0.78, 0.42, 0.026, M["wood_warm"])
    b.add_box(-0.68, -0.32, 0.022, 0.68, 0.32, 0.034, M["rug_warm"])
    b.add_box(-0.46, -0.06, 0.030, 0.46, 0.06, 0.038, M["ribbon_gold"])
    out = os.path.join(INT_DIR, "int_exit_mat.glb")
    normalize_and_export_glb([b.build_object()], out)
    return out


# ==================== 3. FULL-ROOM ASSEMBLED INTERIOR DIORAMA PREVIEWS ====================
def _render_assembled_room_preview(room_key, shell_glb, placements, npc_placement, out_png):
    """
    Imports REAL exported .glb room shell + REAL exported furniture .glbs + REAL NPC .glb
    into one Blender studio scene and renders [3/4 Full Cutaway Room | Close-Up Focal Area]
    so we inspect the exact assembled 3D house interior before Step 3!
    """
    scene = reset_scene()

    def place_glb(path, loc=(0, 0, 0), rot_z_deg=0, scale=1.0, hide_alt_face=False):
        before = set(scene.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        roots = [o for o in scene.objects if o not in before and o.parent is None]
        for o in roots:
            o.location = Vector(loc)
            o.rotation_euler = Euler((0, 0, math.radians(rot_z_deg)), 'XYZ')
            o.scale = Vector((scale, scale, scale))
        if hide_alt_face:
            for o in scene.objects:
                if o not in before and any(o.name.startswith(h) for h in ("Eyes_Closed", "Mouth_Open_Small", "Mouth_Open_Wide")):
                    o.hide_render = True
                    o.hide_viewport = True

    place_glb(shell_glb, (0, 0, 0), 0)
    for glb_path, loc, rz in placements:
        place_glb(glb_path, loc, rz)
    if npc_placement:
        nglb, nloc, nrz = npc_placement
        place_glb(nglb, nloc, nrz, hide_alt_face=True)

    # Cozy warm indoor studio lighting!
    world = bpy.data.worlds.new("IntPreviewWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.04, 0.05, 0.10, 1.0)
        bg.inputs[1].default_value = 0.55

    scene.render.engine = 'BLENDER_EEVEE'
    scene.view_settings.view_transform = 'Standard'
    scene.render.resolution_x = 640
    scene.render.resolution_y = 480
    scene.render.resolution_percentage = 100

    def add_light(name, ltype, energy, color, loc, size_val=2.5):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == 'AREA':
            ld.size = size_val
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        scene.collection.objects.link(lo)

    add_light("CeilingWarm", 'POINT', 480, (1.0, 0.86, 0.66), (0.0, 0.0, 3.4))
    add_light("FrontFill", 'AREA', 240, (0.95, 0.90, 0.82), (0.0, -6.5, 4.2), 4.0)
    add_light("SideWarm", 'POINT', 180, (1.0, 0.72, 0.44), (-2.6, 0.4, 1.8))

    cam_data = bpy.data.cameras.new("RoomCam")
    cam_data.lens = 36.0
    cam_obj = bpy.data.objects.new("RoomCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        ((0.0, -9.8, 6.2), (0.0, 0.4, 1.1)),   # Full 3/4 Cutaway Diorama Overview
        ((2.2, -6.2, 3.6), (-0.4, 0.6, 1.1)),  # Angled Closer Detail View
    ]
    tmp_paths = []
    for idx, (cpos, ctgt) in enumerate(views):
        _point_camera_at(cam_obj, cpos, ctgt)
        tp = out_png.replace(".png", f"_v{idx}.png")
        scene.render.filepath = tp
        bpy.ops.render.render(write_still=True)
        tmp_paths.append(tp)

    _stitch_images_horizontal(tmp_paths, out_png)
    print(f"[INTERIOR ROOM PREVIEW OK] {os.path.relpath(out_png, ROOT_DIR)}")


def build_all_interiors():
    print("\n=== BUILDING 4 PHASE 4 3D CUTAWAY HOUSE INTERIORS & 18 FURNITURE MODELS ===")
    s_kind = _build_room_shell("Room_Shell_Kindness", os.path.join(INT_DIR, "room_shell_kindness.glb"), "floor_oak", "wall_cream", "wood_warm", "soul_green", seed=11)
    s_pat  = _build_room_shell("Room_Shell_Patience", os.path.join(INT_DIR, "room_shell_patience.glb"), "floor_walnut", "wall_blue", "wood_dark", "soul_cyan", seed=22)
    s_brav = _build_room_shell("Room_Shell_Bravery", os.path.join(INT_DIR, "room_shell_bravery.glb"), "floor_chestnut", "wall_brick", "wood_dark", "soul_orange", seed=33)
    s_pers = _build_room_shell("Room_Shell_Perseverance", os.path.join(INT_DIR, "room_shell_perseverance.glb"), "floor_plum", "wall_lilac", "wood_plum", "soul_purple", seed=44)

    f_fire   = build_int_fireplace()
    f_bake   = build_int_bakery_counter()
    f_tea    = build_int_tea_table()
    f_chair  = build_int_wood_chair()
    f_bshelf = build_int_shelf_bakery()
    f_clock  = build_int_grandfather_clock()
    f_sdesk  = build_int_study_desk()
    f_bed    = build_int_cozy_bed()
    f_bench  = build_int_reading_bench()
    f_easel  = build_int_studio_easel()
    f_art    = build_int_art_table()
    f_rack   = build_int_canvas_rack()
    f_sofa   = build_int_cozy_sofa()
    f_book   = build_int_grand_bookshelf()
    f_ldesk  = build_int_library_desk()
    f_win    = build_int_window_curtain()
    f_tree   = build_int_mini_tree()
    f_lamp   = build_int_floor_lamp()
    f_rug_w  = _build_rug("Int_Rug_Warm", os.path.join(INT_DIR, "int_rug_warm.glb"), "rug_warm", "wood_warm", "sofa_cream")
    f_rug_c  = _build_rug("Int_Rug_Cool", os.path.join(INT_DIR, "int_rug_cool.glb"), "rug_cool", "wood_dark", "plaster_blue")
    f_rug_p  = _build_rug("Int_Rug_Plum", os.path.join(INT_DIR, "int_rug_plum.glb"), "rug_plum", "wood_plum", "plaster_lilac")
    f_exit   = build_int_exit_mat()

    # Contact Sheets for ALL Furniture & Decor Assets
    render_props_contact_sheet(
        [f_fire, f_bake, f_tea, f_chair, f_bshelf, f_clock, f_sdesk, f_bed],
        os.path.join(PREVIEWS_DIR, "interior_furniture_sheet_a.png"),
        cols=4, spacing=3.4,
    )
    render_props_contact_sheet(
        [f_bench, f_easel, f_art, f_rack, f_sofa, f_book, f_ldesk, f_tree, f_lamp, f_win],
        os.path.join(PREVIEWS_DIR, "interior_furniture_sheet_b.png"),
        cols=5, spacing=3.2,
    )

    # Full Assembled 3D Interior Diorama Previews for ALL 4 HOUSES!
    npcs_dir = os.path.join(MODELS_DIR, "npcs")
    # 1. Kindness — Tiệm Bánh Quế (note Blender +Y = Three.js -Z North!)
    _render_assembled_room_preview(
        "kindness", s_kind,
        [
            (f_exit,   (0.0, -2.75, 0.09), 0),
            (f_rug_w,  (-0.5, -0.2, 0.09), 0),
            (f_fire,   (-3.45, 0.6, 0.09), -90),
            (f_bake,   (0.0, 2.55, 0.09), 0),
            (f_bshelf, (-2.6, 2.82, 0.09), 0),
            (f_win,    (2.4, 3.04, 1.32), 0),
            (f_tea,    (-0.7, -0.3, 0.09), 0),
            (f_chair,  (-1.6, -0.3, 0.09), -90),
            (f_chair,  (0.2, -0.3, 0.09), 90),
            (f_tree,   (3.15, 2.25, 0.09), 0),
            (f_lamp,   (3.35, -0.6, 0.09), 0),
        ],
        (os.path.join(npcs_dir, "npc_ba_cu_may.glb"), (1.6, 0.7, 0.09), 15),
        os.path.join(PREVIEWS_DIR, "interior_room_kindness.png"),
    )
    # 2. Patience — Nhà Thợ Đồng Hồ (quiet empty room with swinging Grandfather Clock!)
    _render_assembled_room_preview(
        "patience", s_pat,
        [
            (f_exit,  (0.0, -2.75, 0.09), 0),
            (f_rug_c, (0.2, 0.2, 0.09), 0),
            (f_bed,   (-3.05, -0.4, 0.09), 0),
            (f_win,   (-1.9, 3.04, 1.32), 0),
            (f_bench, (-1.9, 2.60, 0.09), 0),
            (f_sdesk, (0.3, 1.15, 0.09), 0),
            (f_chair, (0.3, 0.15, 0.09), 180),
            (f_clock, (2.85, 2.65, 0.09), 0),
            (f_tree,  (3.25, -1.1, 0.09), 0),
            (f_lamp,  (3.35, 0.8, 0.09), 0),
        ],
        None,
        os.path.join(PREVIEWS_DIR, "interior_room_patience.png"),
    )
    # 3. Bravery — Xưởng Vẽ Đêm Đông
    _render_assembled_room_preview(
        "bravery", s_brav,
        [
            (f_exit,  (0.0, -2.75, 0.09), 0),
            (f_rug_w, (-0.2, 0.0, 0.09), 0),
            (f_sofa,  (-2.95, -0.2, 0.09), -90),
            (f_win,   (0.1, 3.04, 1.40), 0),
            (f_easel, (-0.9, 1.25, 0.09), 14),
            (f_art,   (3.15, 0.5, 0.09), 90),
            (f_rack,  (2.55, 2.65, 0.09), 0),
            (f_fire,  (-2.65, 2.55, 0.09), 0),
            (f_lamp,  (3.30, -1.2, 0.09), 0),
        ],
        (os.path.join(npcs_dir, "npc_cau_hoa_si.glb"), (1.2, 0.9, 0.09), -18),
        os.path.join(PREVIEWS_DIR, "interior_room_bravery.png"),
    )
    # 4. Perseverance — Thư Viện Nhỏ
    _render_assembled_room_preview(
        "perseverance", s_pers,
        [
            (f_exit,  (0.0, -2.75, 0.09), 0),
            (f_rug_p, (-0.3, 0.2, 0.09), 0),
            (f_fire,  (-3.45, 0.7, 0.09), -90),
            (f_sofa,  (-2.55, -1.5, 0.09), -45),
            (f_win,   (-0.5, 3.04, 1.32), 0),
            (f_ldesk, (-0.3, 0.95, 0.09), 0),
            (f_chair, (-0.3, -0.05, 0.09), 180),
            (f_book,  (3.35, 0.85, 0.09), 90),
            (f_book,  (2.15, 2.80, 0.09), 0),
            (f_tree,  (-2.25, 2.55, 0.09), 0),
            (f_lamp,  (3.35, -1.2, 0.09), 0),
        ],
        (os.path.join(npcs_dir, "npc_ong_lao_thu_vien.glb"), (1.6, -0.5, 0.09), -20),
        os.path.join(PREVIEWS_DIR, "interior_room_perseverance.png"),
    )


if __name__ == "__main__":
    build_all_interiors()
