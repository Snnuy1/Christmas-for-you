"""
build_props.py — Complete Blocky-Pixel 3D Props Library for Phase 4 & Phase 5:
  Shared / Nature:
    - grand_tree.glb          (7.6m Hero Christmas Tree with Tier_0..3 & Star_Top lights!)
    - pine_tree_a.glb         (5-tier staggered voxel snowy pine A)
    - pine_tree_b.glb         (4-tier tall slim voxel snowy pine B)
    - snow_bush.glb           (Evergreen holly bush with red berries & snow)
    - snow_logs.glb           (Stacked firewood logs dusted with snow)
    - snow_mound.glb          (Sculpted roadside snowbank drift)
  Phase 4 Street & Lighting:
    - street_lamp.glb         (Modular wrought-iron lamp with independent Bulb_Core!)
    - wood_fence_segment.glb  (Snow-capped timber picket fence section)
    - wood_fence_gate.glb     (Modular East Shortcut Fence Gate with hinged Gate_Leaf!)
    - park_bench.glb          (Iron legs, armrests & individual spaced wood slats)
    - signpost.glb            (4-way directional Christmas village signpost)
    - mailbox.glb             (Red Christmas mailbox with side flag & snow cap)
    - gift_cluster.glb        (3 detailed gift boxes with overhanging lids, 3D ribbons & bows)
    - easel_outdoor.glb       (Bravery outdoor wooden painter's easel with canvas)
    - clock_post.glb          (Antique standing town-square clock post for Clockmaker)
    - string_light_post.glb   (Festive wooden post with warm overhead lantern)
  Phase 5 Quiet Christmas Garden:
    - stone_pedestal.glb      (Carved stepped stone shrine pedestal with snow cushion)
    - keepsake_gramophone.glb (Antique brass-horn gramophone on carved wood cabinet)
    - keepsake_ornament.glb   (Crimson & gold NOEL special ornament on display stand)
    - keepsake_musicbox.glb   (Open classic wood music box exposing brass cylinder)
    - letter_table.glb        (Round wood table with mini lantern & wax-sealed letter)
    - starflower_cluster.glb  (Glowing winter starflower crystal shrub)
    - stone_garden_wall.glb   (Low carved stone perimeter wall with snow top)
    - stone_wall_pillar.glb   (Corner stone pillar with glowing garden cap lantern)
    - garden_entry_arch.glb   (Southern wrought-iron garden archway)
"""

import os
import math
import random
import bpy
from mathutils import Vector

from common_utils import (
    PX, MODELS_DIR, PREVIEWS_DIR,
    reset_scene, get_shared_materials, make_pixel_material,
    PixelMeshBuilder, normalize_and_export_glb,
    render_glb_3view_preview, render_props_contact_sheet,
)


def _new_empty(name, loc=(0, 0, 0), parent=None):
    em = bpy.data.objects.new(name, None)
    em.location = Vector(loc)
    bpy.context.scene.collection.objects.link(em)
    if parent is not None:
        em.parent = parent
    return em


# ==================== 1. TREES & NATURE ====================
def build_grand_tree():
    """
    Hero 7.6m Christmas Tree (`grand_tree.glb`) with:
      - Solid trunk & snow-mound base + ring of wrapped gift boxes underneath
      - 6 staggered blocky-pixel foliage tiers rotated organically (NO smooth cones!)
      - Asymmetric 3D snow blankets on upper ledges of each tier
      - 3D ornaments + modular lighting children (`Tier_0`, `Tier_1`, `Tier_2`, `Tier_3`, `Star_Top`)
        so Phase 5 lights them up sequentially from bottom to top!
    """
    reset_scene()
    M = get_shared_materials()
    mats = list(M.values())
    root = _new_empty("Grand_Tree_Root")

    b = PixelMeshBuilder("Tree_Body", mats)
    # Snow base mound + sturdy bark trunk
    b.add_cbox(0, 0, 0.16, 2.6, 2.6, 0.32, M["snow_bright"])
    b.add_cbox(0, 0, 0.32, 1.9, 1.9, 0.24, M["snow"])
    b.add_box(-0.46, -0.46, 0.0, 0.46, 0.46, 1.85, M["wood_pine"])
    # Root buttress blocks
    for dx, dy in ((-0.45, 0), (0.45, 0), (0, -0.45), (0, 0.45)):
        b.add_cbox(dx, dy, 0.35, 0.38, 0.38, 0.55, M["wood_pine"])

    # 6 Staggered Voxel Foliage Tiers (each tier has rotated cross-boughs + 3D snow clusters!)
    tiers = [
        (1.45, 2.55, 0.95, 0, M["pine_deep"]),
        (2.35, 2.15, 0.92, 24, M["pine_mid"]),
        (3.22, 1.78, 0.88, -18, M["pine_deep"]),
        (4.05, 1.42, 0.84, 32, M["pine_mid"]),
        (4.85, 1.04, 0.80, -14, M["pine_bright"]),
        (5.60, 0.66, 0.78, 22, M["pine_mid"]),
        (6.30, 0.36, 0.62, 0, M["pine_bright"]),
    ]
    ornament_mats = [M["ribbon_red"], M["brass"], M["soul_cyan"], M["ribbon_red"], M["ribbon_gold"]]
    rng = random.Random(55)

    for idx, (tz, rad, th, yaw, pmat) in enumerate(tiers):
        # Core voxel octagon-like stepped cluster (2 crossed rotated boxes = rich blocky silhouette!)
        b.add_rot_box(0, 0, tz + th * 0.42, rad * 1.82, rad * 1.44, th, (0, 0, yaw), pmat)
        b.add_rot_box(0, 0, tz + th * 0.48, rad * 1.44, rad * 1.82, th * 0.86, (0, 0, yaw + 45), pmat)
        # Lush visible 3D snow blanket shelves resting on upper ledges of each tier!
        b.add_rot_box(0, 0, tz + th * 0.94, rad * 1.62, rad * 1.28, 0.14, (0, 0, yaw + 10), M["snow_bright"])
        b.add_rot_box(0, 0, tz + th * 0.96, rad * 1.26, rad * 1.56, 0.12, (0, 0, yaw + 52), M["snow"])
        # Drooping outer pixel bough clusters + prominent hanging ornaments + golden tinsel garlands!
        n_boughs = max(5, 9 - idx)
        for k in range(n_boughs):
            ang = math.radians(yaw + (360.0 * k) / n_boughs)
            bx = math.cos(ang) * rad * 0.84
            by = math.sin(ang) * rad * 0.84
            bs = max(0.34, rad * 0.44)
            b.add_rot_box(bx, by, tz + th * 0.26, bs, bs, th * 0.60, (0, 0, math.degrees(ang)), pmat)
            b.add_rot_box(bx * 0.98, by * 0.98, tz + th * 0.62, bs * 0.92, bs * 0.92, 0.15, (0, 0, math.degrees(ang)), M["snow_bright"])
            # Prominent 3D hanging ornaments protruding cleanly OUTSIDE boughs!
            if idx < 6:
                ox = math.cos(ang) * (rad * 1.08)
                oy = math.sin(ang) * (rad * 1.08)
                om = ornament_mats[(idx * 3 + k) % len(ornament_mats)]
                b.add_cbox(ox, oy, tz + 0.14, 0.24, 0.24, 0.24, om)
                b.add_cbox(ox, oy, tz + 0.27, 0.09, 0.09, 0.06, M["brass"])
            # Golden garland tinsel bead segments draped between boughs
            if idx < 5:
                ang_mid = ang + math.pi / n_boughs
                gx = math.cos(ang_mid) * (rad * 1.04)
                gy = math.sin(ang_mid) * (rad * 1.04)
                b.add_rot_box(gx, gy, tz + 0.32, 0.36, 0.10, 0.10, (0, 0, math.degrees(ang_mid) + 90), M["ribbon_gold"])

    # Crown snow tuft below star
    b.add_cbox(0, 0, 6.92, 0.34, 0.34, 0.26, M["pine_bright"])
    b.build_object(parent=root)

    # Modular Lighting Children (`Tier_0` .. `Tier_3` fairy bulbs pushed cleanly outside boughs + `Star_Top`)!
    light_tiers = [
        ("Tier_0", 1.85, 2.66, 12),
        ("Tier_1", 3.05, 2.16, 10),
        ("Tier_2", 4.25, 1.64, 8),
        ("Tier_3", 5.42, 1.08, 6),
    ]
    bulb_palette = [M["bulb_gold"], M["bulb_red"], M["bulb_mint"], M["bulb_gold"]]
    for t_idx, (tname, lz, lrad, count) in enumerate(light_tiers):
        lb = PixelMeshBuilder(tname, mats)
        for k in range(count):
            ang = (2.0 * math.pi * k) / count + t_idx * 0.45
            bx = math.cos(ang) * lrad
            by = math.sin(ang) * lrad
            bz = lz + math.sin(k * 1.7) * 0.18
            lb.add_cbox(bx, by, bz, 0.18, 0.18, 0.18, bulb_palette[(k + t_idx) % len(bulb_palette)])
        lb.build_object(parent=root)

    # 3D Blocky Star Topper (`Star_Top`) at z = 7.35m!
    sb = PixelMeshBuilder("Star_Top", mats)
    sb.add_cbox(0, 0, 7.04, 0.10, 0.10, 0.22, M["brass"])  # mount stem
    sb.add_cbox(0, 0, 7.36, 0.44, 0.16, 0.44, M["bulb_gold"])
    sb.add_rot_box(0, 0, 7.36, 0.44, 0.16, 0.44, (0, 45, 0), M["bulb_gold"])
    sb.add_cbox(0, 0, 7.36, 0.72, 0.10, 0.16, M["bulb_gold"])
    sb.add_cbox(0, 0, 7.36, 0.16, 0.10, 0.72, M["bulb_gold"])
    sb.add_cbox(0, 0, 7.36, 0.16, 0.44, 0.44, M["bulb_gold"])  # 3D cross volume so star glows from every angle!
    sb.build_object(parent=root)

    out = os.path.join(MODELS_DIR, "shared", "grand_tree.glb")
    normalize_and_export_glb([root], out, center_xy=True, ground_z=True)
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "prop_grand_tree.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.55)
    return out


def build_pine_variants():
    """2 distinct snowy voxel pine tree variants (`pine_tree_a.glb`, `pine_tree_b.glb`) for instancing."""
    configs = [
        ("pine_tree_a.glb", "Pine_Tree_A", [
            (0.95, 1.55, 0.78, 0, "pine_deep"),
            (1.65, 1.28, 0.75, 28, "pine_mid"),
            (2.35, 0.98, 0.72, -16, "pine_deep"),
            (3.00, 0.68, 0.68, 35, "pine_mid"),
            (3.60, 0.36, 0.62, 12, "pine_bright"),
        ]),
        ("pine_tree_b.glb", "Pine_Tree_B", [
            (1.10, 1.25, 0.84, 15, "pine_mid"),
            (1.90, 1.02, 0.82, -22, "pine_deep"),
            (2.68, 0.78, 0.80, 30, "pine_mid"),
            (3.42, 0.50, 0.74, -10, "pine_bright"),
            (4.10, 0.26, 0.62, 45, "pine_bright"),
        ]),
    ]
    paths = []
    for fname, name, tiers in configs:
        reset_scene()
        M = get_shared_materials()
        b = PixelMeshBuilder(name, list(M.values()))
        b.add_cbox(0, 0, 0.12, 1.35, 1.35, 0.24, M["snow_bright"])
        b.add_box(-0.26, -0.26, 0.0, 0.26, 0.26, 1.35, M["wood_pine"])
        for idx, (tz, rad, th, yaw, pkey) in enumerate(tiers):
            pm = M[pkey]
            b.add_rot_box(0, 0, tz + th * 0.42, rad * 1.85, rad * 1.45, th, (0, 0, yaw), pm)
            b.add_rot_box(0, 0, tz + th * 0.48, rad * 1.45, rad * 1.85, th * 0.84, (0, 0, yaw + 45), pm)
            b.add_rot_box(0, 0, tz + th * 0.90, rad * 1.55, rad * 1.30, 0.14, (0, 0, yaw + 12), M["snow_bright"])
            b.add_rot_box(0, 0, tz + th * 0.94, rad * 1.20, rad * 1.50, 0.12, (0, 0, yaw + 55), M["snow"])
        # Snow peak
        top_z = tiers[-1][0] + tiers[-1][2] + 0.14
        b.add_cbox(0, 0, top_z, 0.28, 0.28, 0.26, M["snow_bright"])
        obj = b.build_object()
        out = os.path.join(MODELS_DIR, "shared", fname)
        normalize_and_export_glb([obj], out, center_xy=True, ground_z=True)
        paths.append(out)
    return paths


def build_nature_props():
    """snow_bush.glb, snow_logs.glb, snow_mound.glb, starflower_cluster.glb"""
    paths = []

    # 1. Snow Bush with crimson holly berries
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Snow_Bush", list(M.values()))
    b.add_cbox(0, 0, 0.42, 1.15, 1.05, 0.84, M["pine_deep"])
    b.add_cbox(-0.46, 0.12, 0.34, 0.72, 0.74, 0.68, M["pine_mid"])
    b.add_cbox(0.48, -0.10, 0.36, 0.68, 0.70, 0.72, M["pine_bright"])
    # Snow caps on bush clusters
    b.add_cbox(0.02, 0.0, 0.86, 0.96, 0.86, 0.16, M["snow_bright"])
    b.add_cbox(-0.46, 0.12, 0.70, 0.58, 0.60, 0.14, M["snow"])
    b.add_cbox(0.48, -0.10, 0.74, 0.56, 0.58, 0.14, M["snow_bright"])
    # Red winter berries
    for bx, by, bz in ((-0.3, -0.53, 0.52), (0.18, -0.54, 0.60), (0.58, -0.45, 0.44), (-0.15, 0.53, 0.55)):
        b.add_cbox(bx, by, bz, 0.10, 0.08, 0.10, M["berry_red"])
    out = os.path.join(MODELS_DIR, "shared", "snow_bush.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 2. Stacked Firewood Logs dusted with snow
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Snow_Logs", list(M.values()))
    # Timber rack supports
    b.add_box(-0.72, -0.42, 0.0, -0.60, 0.42, 0.10, M["wood_dark"])
    b.add_box(0.60, -0.42, 0.0, 0.72, 0.42, 0.10, M["wood_dark"])
    # Pyramid of stacked pixel firewood logs (3 rows)
    rows = [(0.20, 4), (0.42, 3), (0.62, 2)]
    for rz, cnt in rows:
        for i in range(cnt):
            lx = (i - (cnt - 1) * 0.5) * 0.30
            b.add_box(lx - 0.12, -0.48, rz - 0.11, lx + 0.12, 0.48, rz + 0.11, M["wood_pine"])
            b.add_box(lx - 0.09, -0.50, rz - 0.08, lx + 0.09, 0.50, rz + 0.08, M["wood_light"])
    # Snow blanket across top logs
    b.add_box(-0.34, -0.44, 0.72, 0.34, 0.44, 0.84, M["snow_bright"])
    b.add_box(-0.56, -0.40, 0.50, -0.26, 0.40, 0.60, M["snow"])
    out = os.path.join(MODELS_DIR, "shared", "snow_logs.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 3. Sculpted Roadside Snow Mound Drift
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Snow_Mound", list(M.values()))
    b.add_box(-1.35, -0.82, 0.0, 1.35, 0.82, 0.28, M["snow"])
    b.add_box(-1.05, -0.64, 0.24, 0.92, 0.58, 0.50, M["snow_bright"])
    b.add_box(-0.58, -0.42, 0.46, 0.48, 0.38, 0.66, M["snow_bright"])
    out = os.path.join(MODELS_DIR, "shared", "snow_mound.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 4. Secret Starflower Crystal Cluster (Phase 5)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Starflower_Cluster", list(M.values()))
    b.add_cbox(0, 0, 0.10, 0.92, 0.92, 0.20, M["snow_bright"])
    b.add_cbox(0, 0, 0.24, 0.56, 0.56, 0.20, M["pine_mid"])
    # 3 crystalline glowing winter starflowers rising on delicate stems!
    stems = [(0.0, 0.0, 0.88, 0.28), (-0.28, 0.16, 0.62, 0.20), (0.26, -0.14, 0.68, 0.22)]
    for sx, sy, sh, fsz in stems:
        b.add_box(sx - 0.03, sy - 0.03, 0.18, sx + 0.03, sy + 0.03, sh, M["pine_bright"])
        b.add_cbox(sx, sy, sh + 0.04, fsz, fsz * 0.35, fsz, M["bulb_gold"])
        b.add_cbox(sx, sy, sh + 0.04, fsz * 0.35, fsz, fsz, M["bulb_gold"])
        b.add_rot_box(sx, sy, sh + 0.06, fsz * 0.85, fsz * 0.85, fsz * 0.35, (0, 0, 45), M["bulb_cyan"])
    out = os.path.join(MODELS_DIR, "phase5", "starflower_cluster.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    return paths


# ==================== 2. LIGHTING, FENCES & STREET PROPS (PHASE 4) ====================
def build_street_lamp():
    """
    Modular 4.2m Wrought-Iron Christmas Street Lamp (`street_lamp.glb`):
      - Lamp_Body: Stepped cast-iron plinth, notched shaft, curved pixel bracket arm,
                   festive red bow + evergreen sprig on post, hollow 4-bar lantern cage & snowy roof cap!
      - Bulb_Core: Independent inner emissive lantern glass core (can be switched OFF <-> ON dynamically!)
    """
    reset_scene()
    M = get_shared_materials()
    mats = list(M.values())
    root = _new_empty("Street_Lamp_Root")

    b = PixelMeshBuilder("Lamp_Body", mats)
    # Stepped cast-iron plinth base (grounded at z=0)
    b.add_box(-0.34, -0.34, 0.0, 0.34, 0.34, 0.22, M["iron"])
    b.add_box(-0.26, -0.26, 0.20, 0.26, 0.26, 0.52, M["iron"])
    b.add_box(-0.20, -0.20, 0.50, 0.20, 0.20, 0.72, M["iron"])
    # Main post shaft with decorative brass/iron collars
    b.add_box(-0.10, -0.10, 0.70, 0.10, 0.10, 3.65, M["iron"])
    for cz in (1.55, 2.75, 3.55):
        b.add_box(-0.15, -0.15, cz, 0.15, 0.15, cz + 0.10, M["brass"])
    # Festive pine garland & crimson bow tied near upper shaft
    b.add_cbox(0, 0, 2.95, 0.30, 0.30, 0.20, M["pine_mid"])
    b.add_cbox(0, -0.17, 2.96, 0.24, 0.08, 0.14, M["ribbon_red"])
    b.add_cbox(0, -0.17, 2.82, 0.14, 0.06, 0.18, M["ribbon_red"])

    # Classic blocky curved/stepped overhanging bracket arm extending toward -Y (brace cleanly seated inside shaft!)
    b.add_box(-0.07, -0.64, 3.62, 0.07, 0.08, 3.76, M["iron"])
    b.add_rot_box(0.0, -0.28, 3.44, 0.06, 0.46, 0.06, (40, 0, 0), M["iron"])  # diagonal scroll brace
    b.add_box(-0.07, -0.64, 3.46, 0.07, -0.50, 3.66, M["iron"])  # drop neck

    # Hollow 4-pillar lantern housing centered at (0, -0.57, 2.86..3.48)
    ly = -0.57
    b.add_box(-0.28, ly - 0.28, 3.38, 0.28, ly + 0.28, 3.48, M["iron"])  # upper cornice
    b.add_box(-0.18, ly - 0.18, 3.46, 0.18, ly + 0.18, 3.60, M["iron"])  # lantern spire cap
    b.add_box(-0.24, ly - 0.24, 3.47, 0.24, ly + 0.24, 3.55, M["snow_bright"])  # snow cushion on cap!
    b.add_box(-0.22, ly - 0.22, 2.84, 0.22, ly + 0.22, 2.94, M["iron"])  # lower cup
    b.add_box(-0.08, ly - 0.08, 2.72, 0.08, ly + 0.08, 2.86, M["brass"])  # bottom finial drop
    # 4 corner iron cage bars (hollow center holds Bulb_Core!)
    for sx in (-0.21, 0.21):
        for sy in (-0.21, 0.21):
            b.add_box(sx - 0.028, ly + sy - 0.028, 2.92, sx + 0.028, ly + sy + 0.028, 3.40, M["iron"])

    b.build_object(parent=root)

    # Independent Bulb_Core child (warm glowing core + brass inner mantle!)
    bb = PixelMeshBuilder("Bulb_Core", mats)
    bb.add_box(-0.16, ly - 0.16, 2.95, 0.16, ly + 0.16, 3.37, M["bulb_gold"])
    bb.build_object(parent=root)

    out = os.path.join(MODELS_DIR, "shared", "street_lamp.glb")
    normalize_and_export_glb([root], out, center_xy=False, ground_z=True)
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "prop_street_lamp.png"), closeup_focus_z_ratio=0.76, closeup_zoom=0.52)
    return out


def build_fences_and_gates():
    """wood_fence_segment.glb, wood_fence_gate.glb (hinged Gate_Leaf!), string_light_post.glb"""
    paths = []

    # 1. Wood Fence Segment (2.4m wide, 1.25m tall)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Wood_Fence_Segment", list(M.values()))
    # Left & Right main posts with pyramid caps
    for px in (-1.12, 1.12):
        b.add_box(px - 0.10, -0.10, 0.0, px + 0.10, 0.10, 1.24, M["wood_dark"])
        b.add_box(px - 0.13, -0.13, 1.22, px + 0.13, 0.13, 1.32, M["wood_warm"])
        b.add_box(px - 0.11, -0.11, 1.31, px + 0.11, 0.11, 1.39, M["snow_bright"])
    # 2 horizontal rails
    b.add_box(-1.12, -0.05, 0.32, 1.12, 0.05, 0.44, M["wood_warm"])
    b.add_box(-1.12, -0.05, 0.88, 1.12, 0.05, 1.00, M["wood_warm"])
    # 7 vertical pickets with stepped tips + asymmetric snow caps
    for i in range(7):
        vx = -0.84 + i * 0.28
        h_var = 1.16 + ((i % 3) - 1) * 0.03
        b.add_box(vx - 0.075, -0.08, 0.06, vx + 0.075, -0.02, h_var, M["wood_light"])
        b.add_box(vx - 0.05, -0.08, h_var, vx + 0.05, -0.02, h_var + 0.07, M["wood_light"])
    b.add_box(-0.92, -0.10, 1.18, 0.92, 0.06, 1.28, M["snow_bright"])
    out = os.path.join(MODELS_DIR, "phase4", "wood_fence_segment.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 2. Modular East Shortcut Fence Gate (`wood_fence_gate.glb`) with hinged `Gate_Leaf`!
    reset_scene()
    M = get_shared_materials()
    mats = list(M.values())
    root = _new_empty("Wood_Fence_Gate_Root")
    fb = PixelMeshBuilder("Gate_Posts", mats)
    for px in (-1.22, 1.22):
        fb.add_box(px - 0.13, -0.13, 0.0, px + 0.13, 0.13, 1.48, M["wood_dark"])
        fb.add_box(px - 0.17, -0.17, 1.46, px + 0.17, 0.17, 1.58, M["wood_warm"])
        fb.add_box(px - 0.15, -0.15, 1.56, px + 0.15, 0.15, 1.66, M["snow_bright"])
    fb.build_object(parent=root)

    # Hinged Gate_Leaf pivoted at left post inner edge (x = -1.08)
    gl = PixelMeshBuilder("Gate_Leaf", mats)
    gw = 2.14
    gl.add_box(0.0, -0.055, 0.12, 0.12, 0.055, 1.32, M["wood_warm"])
    gl.add_box(gw - 0.12, -0.055, 0.12, gw, 0.055, 1.32, M["wood_warm"])
    gl.add_box(0.0, -0.055, 0.24, gw, 0.055, 0.36, M["wood_warm"])
    gl.add_box(0.0, -0.055, 1.06, gw, 0.055, 1.18, M["wood_warm"])
    # Diagonal Z-brace + vertical slats + iron latch
    gl.add_rot_box(gw * 0.5, 0.0, 0.72, gw * 0.92, 0.08, 0.10, (0, -21, 0), M["wood_dark"])
    for i in range(6):
        vx = 0.26 + i * 0.32
        gl.add_box(vx - 0.07, -0.075, 0.14, vx + 0.07, -0.02, 1.28, M["wood_light"])
    gl.add_box(gw - 0.22, -0.09, 0.78, gw + 0.04, 0.09, 0.88, M["brass"])  # brass latch
    gl.add_box(0.0, -0.08, 0.30, 0.26, 0.08, 0.38, M["iron"])  # lower hinge strap
    gl.add_box(0.0, -0.08, 1.08, 0.26, 0.08, 1.16, M["iron"])  # upper hinge strap
    gl.build_object(location=(-1.08, 0.0, 0.0), parent=root)

    out = os.path.join(MODELS_DIR, "phase4", "wood_fence_gate.glb")
    normalize_and_export_glb([root], out, center_xy=True, ground_z=True)
    paths.append(out)

    # 3. Festive String Light Post
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("String_Light_Post", list(M.values()))
    b.add_box(-0.18, -0.18, 0.0, 0.18, 0.18, 0.26, M["stone_base"])
    b.add_box(-0.10, -0.10, 0.24, 0.10, 0.10, 3.30, M["wood_dark"])
    b.add_box(-0.16, -0.16, 3.26, 0.16, 0.16, 3.40, M["iron"])
    b.add_cbox(0, 0, 3.50, 0.22, 0.22, 0.22, M["bulb_gold"])
    b.add_cbox(0, 0, 2.75, 0.26, 0.26, 0.16, M["pine_mid"])
    out = os.path.join(MODELS_DIR, "shared", "string_light_post.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    return paths


def build_street_props():
    """park_bench, signpost, mailbox, gift_cluster, easel_outdoor, clock_post"""
    paths = []

    # 1. Park Bench (Separate iron legs, armrests, spaced wood seat & backrest slats + snow!)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Park_Bench", list(M.values()))
    # Iron side leg frames & curved-blocky armrests
    for lx in (-0.98, 0.98):
        b.add_box(lx - 0.05, -0.34, 0.0, lx + 0.05, -0.22, 0.48, M["iron"])  # front leg
        b.add_box(lx - 0.05, 0.22, 0.0, lx + 0.05, 0.34, 1.02, M["iron"])   # rear leg + back post
        b.add_box(lx - 0.04, -0.34, 0.42, lx + 0.04, 0.34, 0.50, M["iron"]) # seat rail
        b.add_box(lx - 0.05, -0.32, 0.66, lx + 0.05, 0.30, 0.74, M["iron"]) # armrest top
        b.add_box(lx - 0.04, -0.32, 0.46, lx + 0.04, -0.22, 0.70, M["iron"]) # front arm riser
    # 3 Spaced Wooden Seat Slats (real gaps between slats!)
    for sy in (-0.24, -0.04, 0.16):
        b.add_box(-1.12, sy - 0.075, 0.48, 1.12, sy + 0.075, 0.55, M["wood_warm"])
    # 3 Spaced Wooden Backrest Slats (angled slightly back, real gaps!)
    for sz in (0.66, 0.82, 0.98):
        b.add_box(-1.12, 0.24, sz - 0.055, 1.12, 0.31, sz + 0.055, M["wood_warm"])
    # Cozy snow drift on top backrest & one seat corner
    b.add_box(-1.08, 0.23, 1.02, 1.04, 0.33, 1.10, M["snow_bright"])
    b.add_box(-1.08, -0.30, 0.54, -0.45, 0.18, 0.60, M["snow"])
    out = os.path.join(MODELS_DIR, "shared", "park_bench.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 2. Directional Christmas Village Signpost (4 staggered wooden arrow boards!)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Signpost", list(M.values()))
    b.add_box(-0.24, -0.24, 0.0, 0.24, 0.24, 0.22, M["stone_base"])
    b.add_box(-0.10, -0.10, 0.20, 0.10, 0.10, 2.38, M["wood_dark"])
    b.add_box(-0.14, -0.14, 2.36, 0.14, 0.14, 2.46, M["snow_bright"])
    # 4 staggered directional arrow boards pointing toward the 4 SOUL houses & Gate!
    boards = [
        (2.10, -1, 14, M["soul_cyan"]),
        (1.82, 1, -12, M["soul_purple"]),
        (1.54, -1, -24, M["soul_green"]),
        (1.26, 1, 20, M["soul_orange"]),
    ]
    for bz, side, yaw, accent in boards:
        b.add_rot_box(side * 0.42, 0.0, bz, 0.88, 0.07, 0.20, (0, 0, yaw), M["wood_light"])
        b.add_rot_box(side * 0.84, 0.0, bz, 0.16, 0.07, 0.14, (0, 0, yaw), M["wood_light"])  # arrow tip
        b.add_rot_box(side * 0.66, -0.042, bz, 0.12, 0.025, 0.12, (0, 0, yaw), accent)       # SOUL color dot!
    out = os.path.join(MODELS_DIR, "phase4", "signpost.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 3. Red Christmas Mailbox (with side flag, letter slot & snowy rounded-step roof)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Mailbox", list(M.values()))
    b.add_box(-0.22, -0.22, 0.0, 0.22, 0.22, 0.16, M["stone_base"])
    b.add_box(-0.08, -0.08, 0.14, 0.08, 0.08, 1.06, M["wood_dark"])
    b.add_box(-0.24, -0.34, 1.04, 0.24, 0.34, 1.12, M["wood_warm"])  # shelf
    # Crimson mailbox tunnel body
    b.add_box(-0.22, -0.34, 1.12, 0.22, 0.34, 1.48, M["ribbon_red"])
    b.add_box(-0.18, -0.34, 1.46, 0.18, 0.34, 1.56, M["ribbon_red"])
    b.add_box(-0.17, -0.32, 1.55, 0.17, 0.32, 1.64, M["snow_bright"])  # snow on top
    # Front mail flap + gold trim + letter peeking out!
    b.add_box(-0.18, -0.37, 1.16, 0.18, -0.33, 1.44, M["wood_dark"])
    b.add_box(-0.12, -0.42, 1.24, 0.12, -0.34, 1.32, M["paper"])
    b.add_cbox(0.0, -0.425, 1.28, 0.05, 0.02, 0.05, M["wax_red"])
    # Side brass flag raised up!
    b.add_box(0.22, -0.06, 1.26, 0.26, 0.02, 1.64, M["brass"])
    b.add_box(0.22, -0.18, 1.52, 0.26, -0.04, 1.64, M["brass"])
    out = os.path.join(MODELS_DIR, "phase4", "mailbox.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 4. Festive Gift Cluster (3 boxes with overhanging lids, 4-sided 3D ribbons & sculpted bows!)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Gift_Cluster", list(M.values()))
    gifts = [
        (-0.32, 0.05, 0.62, 0.62, 0.54, M["ribbon_red"], M["ribbon_gold"], 8),
        (0.36, -0.12, 0.48, 0.48, 0.42, M["pine_mid"], M["ribbon_red"], -14),
        (0.10, 0.36, 0.44, 0.44, 0.64, M["soul_cyan"], M["ribbon_gold"], 22),
    ]
    for gx, gy, gw, gd, gh, bmat, rmat, yaw in gifts:
        # Box body + overhanging lid (+0.04m wider)
        b.add_rot_box(gx, gy, gh * 0.42, gw, gd, gh * 0.84, (0, 0, yaw), bmat)
        b.add_rot_box(gx, gy, gh * 0.90, gw + 0.06, gd + 0.06, gh * 0.22, (0, 0, yaw), bmat)
        # 3D Ribbon bands protruding +0.025m on ALL 4 sides + top
        b.add_rot_box(gx, gy, gh * 0.51, gw + 0.09, 0.09, gh + 0.04, (0, 0, yaw), rmat)
        b.add_rot_box(gx, gy, gh * 0.51, 0.09, gd + 0.09, gh + 0.04, (0, 0, yaw), rmat)
        # Sculpted 3D Bow on top!
        b.add_rot_box(gx, gy, gh + 0.07, 0.10, 0.10, 0.10, (0, 0, yaw), rmat)
        b.add_rot_box(gx - 0.10, gy, gh + 0.10, 0.16, 0.09, 0.11, (0, 20, yaw), rmat)
        b.add_rot_box(gx + 0.10, gy, gh + 0.10, 0.16, 0.09, 0.11, (0, -20, yaw), rmat)
    out = os.path.join(MODELS_DIR, "shared", "gift_cluster.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 5. Outdoor Wooden Painter's Easel (Bravery Studio Yard)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Easel_Outdoor", list(M.values()))
    # A-frame tripod legs
    b.add_rot_box(-0.34, -0.10, 0.88, 0.07, 0.07, 1.82, (8, 9, 0), M["wood_warm"])
    b.add_rot_box(0.34, -0.10, 0.88, 0.07, 0.07, 1.82, (8, -9, 0), M["wood_warm"])
    b.add_rot_box(0.0, 0.36, 0.86, 0.07, 0.07, 1.84, (-22, 0, 0), M["wood_dark"])
    # Shelf ledge + Framed Christmas Gate Canvas!
    b.add_box(-0.56, -0.26, 0.78, 0.56, -0.06, 0.86, M["wood_dark"])
    b.add_rot_box(0.0, -0.14, 1.28, 0.92, 0.07, 0.86, (10, 0, 0), M["wood_light"])
    b.add_rot_box(0.0, -0.175, 1.28, 0.78, 0.03, 0.72, (10, 0, 0), M["glass_warm"])  # glowing sketch of Gate!
    b.add_rot_box(0.0, -0.195, 1.24, 0.44, 0.025, 0.44, (10, 0, 0), M["iron"])       # tiny gate arch silhouette
    out = os.path.join(MODELS_DIR, "phase4", "easel_outdoor.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 6. Standing Antique Town Clock Post (Patience Landmark in NW Square!)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Clock_Post", list(M.values()))
    b.add_box(-0.38, -0.38, 0.0, 0.38, 0.38, 0.32, M["stone_dark"])
    b.add_box(-0.28, -0.28, 0.30, 0.28, 0.28, 0.78, M["iron"])
    b.add_box(-0.14, -0.14, 0.76, 0.14, 0.14, 2.55, M["iron"])
    b.add_box(-0.22, -0.22, 2.48, 0.22, 0.22, 2.62, M["brass"])
    # Double-sided Ornate Clock Housing at top (z = 2.60..3.52)
    b.add_box(-0.48, -0.22, 2.62, 0.48, 0.22, 3.54, M["wood_dark"])
    b.add_cbox(0, -0.23, 3.08, 0.82, 0.07, 0.82, M["brass"])
    b.add_cbox(0, -0.26, 3.08, 0.70, 0.05, 0.70, M["wood_dark"], front_mat=M["clock_face"], front_full_uv=True)
    b.add_cbox(0, 0.23, 3.08, 0.82, 0.07, 0.82, M["brass"])
    b.add_cbox(0, 0.26, 3.08, 0.70, 0.05, 0.70, M["clock_face"])
    # Snow-capped spire crown
    b.add_box(-0.54, -0.28, 3.52, 0.54, 0.28, 3.64, M["iron"])
    b.add_box(-0.34, -0.20, 3.62, 0.34, 0.20, 3.82, M["iron"])
    b.add_box(-0.50, -0.25, 3.63, 0.50, 0.25, 3.72, M["snow_bright"])
    b.add_cbox(0, 0, 3.92, 0.14, 0.14, 0.22, M["brass"])
    out = os.path.join(MODELS_DIR, "phase4", "clock_post.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    return paths


# ==================== 3. PHASE 5 QUIET CHRISTMAS GARDEN PROPS ====================
def build_phase5_props():
    """
    stone_pedestal, keepsake_gramophone, keepsake_ornament, keepsake_musicbox,
    letter_table, stone_garden_wall, stone_wall_pillar, garden_entry_arch
    """
    paths = []

    # 1. Carved Stepped Stone Shrine Pedestal (`stone_pedestal.glb`, height = 1.18m)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Stone_Pedestal", list(M.values()))
    b.add_box(-0.62, -0.62, 0.0, 0.62, 0.62, 0.18, M["stone_dark"])
    b.add_box(-0.50, -0.50, 0.16, 0.50, 0.50, 0.32, M["stone_base"])
    b.add_box(-0.38, -0.38, 0.30, 0.38, 0.38, 0.94, M["stone_base"])
    # Recessed decorative panels on all 4 faces using proud corner pilasters
    for cx in (-1, 1):
        for cy in (-1, 1):
            b.add_box(cx * 0.30 - 0.10, cy * 0.30 - 0.10, 0.32, cx * 0.30 + 0.10, cy * 0.30 + 0.10, 0.92, M["stone_light"])
    # Stepped tabletop cornice + crisp snow edge framing
    b.add_box(-0.52, -0.52, 0.92, 0.52, 0.52, 1.06, M["stone_light"])
    b.add_box(-0.58, -0.58, 1.04, 0.58, 0.58, 1.18, M["stone_light"])
    b.add_box(-0.56, -0.56, 1.17, 0.56, -0.44, 1.23, M["snow_bright"])
    b.add_box(-0.56, 0.44, 1.17, 0.56, 0.56, 1.23, M["snow_bright"])
    out = os.path.join(MODELS_DIR, "phase5", "stone_pedestal.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 2. Keepsake 1: Antique Brass-Horn Gramophone (`keepsake_gramophone.glb`)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Keepsake_Gramophone", list(M.values()))
    # Carved mahogany cabinet + brass corner trim + crank handle
    b.add_box(-0.32, -0.32, 0.0, 0.32, 0.32, 0.08, M["wood_dark"])
    b.add_box(-0.28, -0.28, 0.06, 0.28, 0.28, 0.30, M["wood_warm"])
    b.add_box(-0.31, -0.31, 0.28, 0.31, 0.31, 0.34, M["wood_dark"])
    b.add_box(0.28, -0.04, 0.16, 0.38, 0.04, 0.22, M["brass"])  # crank arm
    b.add_box(0.36, -0.04, 0.16, 0.42, 0.12, 0.22, M["wood_dark"])  # crank knob
    # Black vinyl turntable platter + tonearm
    b.add_cylinder_blocky(0, 0, 0.33, 0.39, 0.22, 0.22, 8, M["coal"])
    b.add_cbox(0, 0, 0.40, 0.08, 0.08, 0.04, M["ribbon_red"])
    # Curved blocky brass acoustic horn flaring forward (-Y) & upward!
    b.add_box(-0.06, 0.16, 0.34, 0.06, 0.28, 0.62, M["brass"])
    b.add_rot_box(0.0, 0.12, 0.68, 0.18, 0.24, 0.20, (-28, 0, 0), M["brass"])
    b.add_rot_box(0.0, -0.04, 0.80, 0.34, 0.26, 0.34, (-28, 0, 0), M["brass"])
    b.add_rot_box(0.0, -0.18, 0.90, 0.50, 0.14, 0.50, (-28, 0, 0), M["brass"])
    b.add_rot_box(0.0, -0.21, 0.91, 0.38, 0.12, 0.38, (-28, 0, 0), M["wood_dark"])  # horn throat cavity!
    out = os.path.join(MODELS_DIR, "phase5", "keepsake_gramophone.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 3. Keepsake 2: Crimson & Gold NOEL Special Ornament on Display Stand (`keepsake_ornament.glb`)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Keepsake_Ornament", list(M.values()))
    # Brass curved display hook stand
    b.add_box(-0.24, -0.24, 0.0, 0.24, 0.24, 0.07, M["brass"])
    b.add_box(-0.04, 0.14, 0.06, 0.04, 0.22, 0.92, M["brass"])
    b.add_box(-0.04, -0.04, 0.86, 0.04, 0.22, 0.94, M["brass"])
    b.add_box(-0.03, -0.03, 0.74, 0.03, 0.03, 0.88, M["brass"])
    # Chunky blocky-pixel Crimson Ornament Sphere suspended from hook
    b.add_cbox(0, 0, 0.44, 0.44, 0.44, 0.44, M["ribbon_red"])
    b.add_cbox(0, 0, 0.44, 0.50, 0.34, 0.34, M["ribbon_red"])
    b.add_cbox(0, 0, 0.44, 0.34, 0.50, 0.34, M["ribbon_red"])
    b.add_cbox(0, 0, 0.44, 0.34, 0.34, 0.50, M["ribbon_red"])
    # Golden snowflake relief band & crown cap!
    b.add_cbox(0, 0, 0.44, 0.53, 0.53, 0.08, M["ribbon_gold"])
    b.add_cbox(0, -0.26, 0.44, 0.18, 0.04, 0.18, M["bulb_gold"])
    b.add_cbox(0, 0, 0.70, 0.16, 0.16, 0.10, M["brass"])
    out = os.path.join(MODELS_DIR, "phase5", "keepsake_ornament.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 4. Keepsake 3: Open Classic Wooden Music Box (`keepsake_musicbox.glb`)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Keepsake_MusicBox", list(M.values()))
    # Carved red-mahogany chest base + brass feet
    for fx in (-0.28, 0.28):
        for fy in (-0.20, 0.20):
            b.add_cbox(fx, fy, 0.04, 0.10, 0.10, 0.08, M["brass"])
    b.add_box(-0.34, -0.24, 0.06, 0.34, 0.24, 0.34, M["wood_warm"])
    b.add_box(-0.36, -0.26, 0.30, 0.36, 0.26, 0.36, M["brass"])  # rim trim
    # Open interior tray with brass musical drum cylinder & comb!
    b.add_box(-0.28, -0.18, 0.32, 0.28, 0.18, 0.38, M["ribbon_red"])  # velvet lining
    b.add_rot_box(-0.04, 0.0, 0.42, 0.34, 0.12, 0.12, (0, 0, 0), M["brass"])  # music cylinder
    b.add_box(-0.18, -0.14, 0.38, 0.14, -0.06, 0.43, M["silver"])  # steel comb teeth
    # Open hinged lid tilted back (+Y) at 68 degrees!
    b.add_rot_box(0.0, 0.26, 0.56, 0.70, 0.08, 0.46, (-22, 0, 0), M["wood_warm"])
    b.add_rot_box(0.0, 0.22, 0.56, 0.56, 0.04, 0.34, (-22, 0, 0), M["bulb_gold"])  # golden inner inlay
    out = os.path.join(MODELS_DIR, "phase5", "keepsake_musicbox.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 5. Final Christmas Letter Round Table (`letter_table.glb`, height = 0.94m)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Letter_Table", list(M.values()))
    # Sturdy turned-blocky pedestal base & 4 splayed feet
    for fx, fy in ((-0.44, 0), (0.44, 0), (0, -0.44), (0, 0.44)):
        b.add_cbox(fx * 0.65, fy * 0.65, 0.08, 0.46 if fy == 0 else 0.16, 0.46 if fx == 0 else 0.16, 0.16, M["wood_dark"])
    b.add_box(-0.16, -0.16, 0.12, 0.16, 0.16, 0.86, M["wood_dark"])
    b.add_box(-0.24, -0.24, 0.42, 0.24, 0.24, 0.56, M["wood_warm"])
    # Chunky octagonal wooden tabletop + lace/cloth runner
    b.add_cylinder_blocky(0, 0, 0.84, 0.94, 0.78, 0.78, 8, M["wood_warm"])
    b.add_box(-0.70, -0.26, 0.935, 0.70, 0.26, 0.96, M["ribbon_red"])
    # Wax-Sealed Final Christmas Letter perched prominently in center!
    b.add_rot_box(-0.08, -0.06, 0.985, 0.44, 0.30, 0.04, (0, 0, -10), M["paper"])
    b.add_rot_box(-0.08, -0.06, 1.01, 0.10, 0.10, 0.03, (0, 0, -10), M["wax_red"])
    # Warm glowing tabletop brass lantern beside the letter!
    b.add_cbox(0.36, 0.18, 1.00, 0.22, 0.22, 0.08, M["brass"])
    b.add_cbox(0.36, 0.18, 1.18, 0.18, 0.18, 0.28, M["bulb_gold"])
    b.add_cbox(0.36, 0.18, 1.35, 0.24, 0.24, 0.08, M["iron"])
    b.add_cbox(0.36, 0.18, 1.43, 0.12, 0.12, 0.09, M["brass"])
    out = os.path.join(MODELS_DIR, "phase5", "letter_table.glb")
    normalize_and_export_glb([b.build_object()], out)
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "prop_letter_table.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.55)
    paths.append(out)

    # 6. Low Carved Stone Garden Wall Segment (`stone_garden_wall.glb`, 3.0m wide)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Stone_Garden_Wall", list(M.values()))
    b.add_box(-1.50, -0.34, 0.0, 1.50, 0.34, 0.24, M["stone_dark"])
    b.add_box(-1.50, -0.28, 0.22, 1.50, 0.28, 0.98, M["stone_base"])
    # Staggered raised stone blocks (+0.035m)
    for k in range(5):
        sx = -1.2 + k * 0.6
        b.add_box(sx - 0.22, -0.315, 0.30 + (k % 2) * 0.28, sx + 0.22, 0.315, 0.56 + (k % 2) * 0.28, M["stone_light"])
    b.add_box(-1.52, -0.36, 0.96, 1.52, 0.36, 1.12, M["stone_light"])
    b.add_box(-1.48, -0.34, 1.11, 1.48, 0.34, 1.24, M["snow_bright"])
    out = os.path.join(MODELS_DIR, "phase5", "stone_garden_wall.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 7. Stone Garden Wall Corner Pillar with Lantern (`stone_wall_pillar.glb`)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Stone_Wall_Pillar", list(M.values()))
    b.add_box(-0.48, -0.48, 0.0, 0.48, 0.48, 0.26, M["stone_dark"])
    b.add_box(-0.40, -0.40, 0.24, 0.40, 0.40, 1.38, M["stone_base"])
    b.add_box(-0.50, -0.50, 1.36, 0.50, 0.50, 1.52, M["stone_light"])
    b.add_box(-0.46, -0.46, 1.51, 0.46, 0.46, 1.60, M["snow_bright"])
    # Warm cap lantern
    b.add_box(-0.18, -0.18, 1.58, 0.18, 0.18, 1.98, M["bulb_gold"])
    for sx in (-0.19, 0.19):
        for sy in (-0.19, 0.19):
            b.add_box(sx - 0.025, sy - 0.025, 1.58, sx + 0.025, sy + 0.025, 2.00, M["iron"])
    b.add_box(-0.26, -0.26, 1.98, 0.26, 0.26, 2.10, M["iron"])
    b.add_box(-0.22, -0.22, 2.09, 0.22, 0.22, 2.17, M["snow_bright"])
    out = os.path.join(MODELS_DIR, "phase5", "stone_wall_pillar.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    # 8. Southern Garden Entry Archway (`garden_entry_arch.glb`)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Garden_Entry_Arch", list(M.values()))
    for sx in (-1.95, 1.95):
        b.add_box(sx - 0.46, -0.46, 0.0, sx + 0.46, 0.46, 0.28, M["stone_dark"])
        b.add_box(sx - 0.38, -0.38, 0.26, sx + 0.38, 0.38, 2.45, M["stone_base"])
        b.add_box(sx - 0.48, -0.48, 2.42, sx + 0.48, 0.48, 2.60, M["stone_light"])
        b.add_box(sx - 0.44, -0.44, 2.58, sx + 0.44, 0.44, 2.68, M["snow_bright"])
    # Continuous overlapping overhead evergreen wrought-iron arch (ZERO air gaps!)
    for i in range(17):
        ang = math.pi * (i / 16.0)
        ax = -math.cos(ang) * 1.95
        az = 2.52 + math.sin(ang) * 1.38
        ry = math.degrees(ang - math.pi * 0.5)
        b.add_rot_box(ax, 0, az, 0.56, 0.24, 0.17, (0, ry, 0), M["iron"])
        if 1 <= i <= 15:
            b.add_rot_box(ax, 0, az + 0.13, 0.56, 0.36, 0.24, (0, ry, 0), M["pine_mid"])
            b.add_rot_box(ax, 0, az + 0.26, 0.48, 0.28, 0.11, (0, ry, 0), M["snow_bright"])
        if i in (3, 8, 13):
            b.add_cbox(ax, -0.19, az - 0.06, 0.15, 0.15, 0.15, M["bulb_gold"])
            b.add_cbox(ax, 0.19, az - 0.06, 0.15, 0.15, 0.15, M["bulb_gold"])
    out = os.path.join(MODELS_DIR, "phase5", "garden_entry_arch.glb")
    normalize_and_export_glb([b.build_object()], out)
    paths.append(out)

    return paths


def build_celestial_props():
    """
    Blender-crafted Blocky-Pixel Celestial Props for Christmas Night Sky:
      - pixel_moon.glb  (Stepped voxel Full Moon with sculpted pale-silver crater facets!)
      - pixel_cloud.glb (Layered blocky-pixel winter night cloud with moonlit underside!)
    """
    paths = []

    # 1. Blocky-Pixel Full Moon (`pixel_moon.glb`, sculpted stepped voxel sphere, ~5.0m diameter)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Pixel_Moon", list(M.values()))
    # Sculpted 9-slice voxel sphere using integer pixel steps (round unmistakable Full Moon!)
    step = 0.56
    rad = 2.45
    for iz in range(-4, 5):
        zc = 2.50 + iz * step
        z_rel = iz * step
        if abs(z_rel) > rad:
            continue
        r_slice = math.sqrt(max(0.0, rad * rad - z_rel * z_rel))
        # Snap width to crisp voxel increments
        w_main = max(step, round((r_slice * 1.92) / step) * step)
        w_cross = max(step, round((r_slice * 1.48) / step) * step)
        b.add_cbox(0, 0, zc, w_main, w_cross, step * 1.02, M["moon_glow"])
        b.add_cbox(0, 0, zc, w_cross, w_main, step * 1.02, M["moon_glow"])
    # Subtle stepped pale lunar maria / crater patches flush on the main front voxel faces (ZERO step-clip!)
    craters = [
        (-0.68, -2.28, 3.06, 0.88, 0.14, 0.56),
        (0.68,  -2.28, 1.94, 0.80, 0.14, 0.56),
        (-0.22, -2.30, 1.94, 0.56, 0.14, 0.44),
        (0.45,  -2.26, 3.06, 0.52, 0.14, 0.46),
        (-0.92, -2.26, 2.50, 0.56, 0.14, 0.52),
    ]
    for cx, cy, cz, cw, cd, ch in craters:
        b.add_cbox(cx, cy, cz, cw, cd, ch, M["moon_crater"])
    out_moon = os.path.join(MODELS_DIR, "shared", "pixel_moon.glb")
    normalize_and_export_glb([b.build_object()], out_moon, center_xy=True, ground_z=True)
    paths.append(out_moon)

    # 2. Blocky-Pixel Winter Night Cloud (`pixel_cloud.glb`, fluffy 3-lobe stepped winter cloud)
    reset_scene()
    M = get_shared_materials()
    b = PixelMeshBuilder("Pixel_Cloud", list(M.values()))
    # Solid continuous moonlit silver-blue underside bed
    b.add_cbox(0.0, 0.0, 0.24, 6.2, 2.2, 0.48, M["cloud_rim"])
    b.add_cbox(-1.8, 0.0, 0.26, 2.6, 1.9, 0.46, M["cloud_rim"])
    b.add_cbox(1.9, 0.0, 0.26, 2.4, 1.8, 0.46, M["cloud_rim"])
    # Overlapping dark-indigo puffy voxel cloud billows (ZERO cracks or gaps!)
    b.add_cbox(0.0, 0.0, 0.76, 5.6, 2.3, 0.76, M["cloud_night"])
    b.add_cbox(-1.55, 0.0, 0.96, 2.7, 2.05, 0.88, M["cloud_night"])
    b.add_cbox(1.45, 0.0, 0.90, 2.5, 1.95, 0.80, M["cloud_night"])
    b.add_cbox(-0.15, 0.0, 1.38, 2.6, 1.80, 0.72, M["cloud_night"])
    out_cloud = os.path.join(MODELS_DIR, "shared", "pixel_cloud.glb")
    normalize_and_export_glb([b.build_object()], out_cloud, center_xy=True, ground_z=True)
    paths.append(out_cloud)

    return paths


def build_all_props():
    print("\n=== BUILDING ALL BLOCKY-PIXEL PROPS (PHASE 4 & PHASE 5) ===")
    gt = build_grand_tree()
    pines = build_pine_variants()
    nature = build_nature_props()
    lamp = build_street_lamp()
    fences = build_fences_and_gates()
    street = build_street_props()
    p5 = build_phase5_props()
    celestial = build_celestial_props()

    # Render clean studio contact-sheet previews grouped logically for thorough QA!
    render_props_contact_sheet(pines + nature, os.path.join(PREVIEWS_DIR, "props_sheet_nature.png"), cols=3)
    render_props_contact_sheet([lamp] + fences + street, os.path.join(PREVIEWS_DIR, "props_sheet_phase4_street.png"), cols=5)
    render_props_contact_sheet(p5, os.path.join(PREVIEWS_DIR, "props_sheet_phase5_garden.png"), cols=4)
    render_props_contact_sheet(celestial, os.path.join(PREVIEWS_DIR, "props_sheet_celestial.png"), cols=2, spacing=7.4)


if __name__ == "__main__":
    build_all_props()
