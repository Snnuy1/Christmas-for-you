"""
build_buildings.py — Deep-Relief 4-Layer Blocky-Pixel Buildings for Phase 4:
  - house_kindness.glb      (Tiệm Bánh Quế — SW · Green Soul)
  - house_patience.glb      (Nhà Thợ Đồng Hồ — NW · Cyan Soul)
  - house_bravery.glb       (Xưởng Vẽ Đêm Đông — SE · Orange Soul)
  - house_perseverance.glb  (Thư Viện Nhỏ — NE · Purple Soul)
  - christmas_gate.glb      (Modular 6-Part Christmas Gate — North Landmark)
  - vista_house_a.glb       (Background Vista Cottage A)
  - vista_house_b.glb       (Background Vista Cottage B)

Each house has:
  • 4 architectural depth layers (recessed doorway/windows, stone foundation + proud bricks/planks,
    corner quoins + beams + shutters + wreaths/signs/awnings, overhanging stepped roof + 3D snow + icicles)
  • Independent hinged `Door_Leaf` child pivoted at its exact left hinge edge!
"""

import os
import math
import random
import bpy
from mathutils import Vector

from common_utils import (
    PX, MODELS_DIR, PREVIEWS_DIR,
    reset_scene, get_shared_materials, PixelMeshBuilder,
    normalize_and_export_glb, render_glb_3view_preview,
)


def _add_stepped_gable_roof(b, hw, hd, z_eave, ridge_h, mat_roof, mat_trim, mat_snow, mat_ice, overhang=0.38, steps=9, seed=1):
    """
    Constructs a chunky blocky-pixel stepped gable roof spanning X in [-hw-ov, +hw+ov],
    Y in [-hd-ov, +hd+ov], rising from z_eave to z_eave + ridge_h, with:
      - Underside eave rafters/fascia
      - Stepped shingled roof slopes (solid closed gable end triangles inside)
      - Thick asymmetric 3D snow blanket on top
      - Staggered icicles along front and back eaves
    """
    rng = random.Random(seed)
    rx = hw + overhang
    ry = hd + overhang

    # Close gable triangles cleanly at X walls so zero hollow gap underneath!
    for i in range(steps):
        t0 = i / steps
        t1 = (i + 1) / steps
        z0 = z_eave + t0 * ridge_h
        z1 = z_eave + t1 * ridge_h + 0.04
        # Roof slopes along Y (front -Y and back +Y) — classic welcoming front-eave cottage!
        cur_y = ry * (1.0 - t0)
        next_y = ry * (1.0 - t1)
        # Solid inner gable wall fill under the roof slope
        if cur_y > 0.05:
            b.add_box(-hw + 0.02, -min(hd, cur_y), z0 - 0.02, hw - 0.02, min(hd, cur_y), z1, mat_trim)
        # Front (-Y) and Back (+Y) roof stair steps (thick 0.24m slab)
        slab_y_min = max(0.0, next_y - 0.14)
        slab_y_max = cur_y + 0.06
        b.add_box(-rx, -slab_y_max, z0, rx, -slab_y_min, z1 + 0.06, mat_roof)
        b.add_box(-rx, slab_y_min, z0, rx, slab_y_max, z1 + 0.06, mat_roof)

        # Asymmetric chunky 3D snow drift resting on top of each roof tier (+0.04m..+0.15m)
        snow_thick = 0.08 + 0.05 * math.sin(i * 1.1 + seed)
        # Break snow into 3 organic overlapping patches along X so it feels hand-sculpted
        for seg in range(3):
            sx0 = -rx - 0.02 + seg * ((2 * rx + 0.04) / 3.0)
            sx1 = sx0 + (2 * rx + 0.04) / 3.0 + 0.03
            st = snow_thick + rng.uniform(-0.025, 0.035)
            b.add_box(sx0, -slab_y_max - 0.02, z1 + 0.04, sx1, -slab_y_min + 0.04, z1 + 0.04 + st, mat_snow)
            b.add_box(sx0, slab_y_min - 0.04, z1 + 0.04, sx1, slab_y_max + 0.02, z1 + 0.04 + st, mat_snow)

    # Ridge cap beam + thick snow crest along top peak
    z_top = z_eave + ridge_h + 0.08
    b.add_box(-rx - 0.04, -0.22, z_top - 0.08, rx + 0.04, 0.22, z_top + 0.10, mat_trim)
    b.add_box(-rx - 0.02, -0.20, z_top + 0.08, rx + 0.02, 0.20, z_top + 0.22, mat_snow)

    # Gable bargeboard trim on left & right ends (-X and +X)
    for side in (-1, 1):
        gx0 = side * (rx - 0.08)
        gx1 = side * (rx + 0.05)
        for i in range(steps):
            t0 = i / steps
            z0 = z_eave + t0 * ridge_h - 0.04
            z1 = z_eave + ((i + 1) / steps) * ridge_h + 0.08
            cy = ry * (1.0 - t0)
            b.add_box(min(gx0, gx1), -cy - 0.06, z0, max(gx0, gx1), -max(0.0, cy - 0.36), z1, mat_trim)
            b.add_box(min(gx0, gx1), max(0.0, cy - 0.36), z0, max(gx0, gx1), cy + 0.06, z1, mat_trim)

    # Exposed wooden rafter tails tucked under front & back eaves
    for k in range(7):
        rx_pos = -hw + 0.25 + k * ((2 * hw - 0.5) / 6.0)
        b.add_box(rx_pos - 0.06, -ry + 0.04, z_eave - 0.14, rx_pos + 0.06, -hd + 0.05, z_eave + 0.02, mat_trim)
        b.add_box(rx_pos - 0.06, hd - 0.05, z_eave - 0.14, rx_pos + 0.06, ry - 0.04, z_eave + 0.02, mat_trim)

    # Hanging 3D snow lip & staggered icicles along front and back eaves!
    b.add_box(-rx - 0.03, -ry - 0.08, z_eave + 0.02, rx + 0.03, -ry + 0.08, z_eave + 0.18, mat_snow)
    b.add_icicles(-rx + 0.18, rx - 0.18, -ry - 0.03, z_eave + 0.03, mat_ice, count=11, seed=seed * 7)
    b.add_icicles(-rx + 0.18, rx - 0.18, ry + 0.03, z_eave + 0.03, mat_ice, count=9, seed=seed * 13)


def _add_chimney(b, cx, cy, z_base, z_top, mat_brick, mat_stone, mat_snow):
    """Chunky brick chimney penetrating roof with proud crown rim & snow collar."""
    cw, cd = 0.78, 0.78
    b.add_box(cx - cw * 0.5, cy - cd * 0.5, z_base, cx + cw * 0.5, cy + cd * 0.5, z_top, mat_brick)
    # Staggered raised bricks on chimney shaft (+0.025m)
    for k in range(5):
        zb = z_base + 0.4 + k * 0.34
        if zb < z_top - 0.28:
            side = -1 if k % 2 == 0 else 1
            b.add_box(cx + side * (cw * 0.5 - 0.02), cy - 0.16, zb, cx + side * (cw * 0.5 + 0.03), cy + 0.16, zb + 0.14, mat_brick)
            b.add_box(cx - 0.18, cy - cd * 0.5 - 0.03, zb + 0.12, cx + 0.14, cy - cd * 0.5 + 0.02, zb + 0.25, mat_brick)
    # Stepped stone cap rim + hollow dark flue top
    b.add_box(cx - cw * 0.58, cy - cd * 0.58, z_top - 0.18, cx + cw * 0.58, cy + cd * 0.58, z_top, mat_stone)
    b.add_box(cx - cw * 0.62, cy - cd * 0.62, z_top, cx + cw * 0.62, cy + cd * 0.62, z_top + 0.12, mat_stone)
    # Snow rim perched on top edges (leaving flue hole center visible!)
    b.add_box(cx - cw * 0.60, cy - cd * 0.60, z_top + 0.11, cx + cw * 0.60, cy - cd * 0.26, z_top + 0.22, mat_snow)
    b.add_box(cx - cw * 0.60, cy + cd * 0.26, z_top + 0.11, cx + cw * 0.60, cy + cd * 0.60, z_top + 0.21, mat_snow)
    b.add_box(cx - cw * 0.60, cy - cd * 0.30, z_top + 0.11, cx - cw * 0.26, cy + cd * 0.30, z_top + 0.20, mat_snow)
    b.add_box(cx + cw * 0.26, cy - cd * 0.30, z_top + 0.11, cx + cw * 0.60, cy + cd * 0.30, z_top + 0.19, mat_snow)


def _add_wall_lantern(b, cx, y_wall, cz, mat_iron, mat_bulb, mat_snow):
    """Protruding wrought-iron wall lantern beside cottage doorway."""
    # Wall plate & arm protruding -Y
    b.add_box(cx - 0.06, y_wall - 0.04, cz - 0.12, cx + 0.06, y_wall + 0.02, cz + 0.12, mat_iron)
    b.add_box(cx - 0.03, y_wall - 0.34, cz + 0.04, cx + 0.03, y_wall, cz + 0.10, mat_iron)
    # Hanging lantern cage
    ly = y_wall - 0.28
    b.add_box(cx - 0.13, ly - 0.13, cz - 0.04, cx + 0.13, ly + 0.13, cz + 0.04, mat_iron)  # cap
    b.add_box(cx - 0.10, ly - 0.10, cz + 0.03, cx + 0.10, ly + 0.10, cz + 0.09, mat_snow)  # snow tuft
    b.add_box(cx - 0.09, ly - 0.09, cz - 0.28, cx + 0.09, ly + 0.09, cz - 0.04, mat_bulb)  # glowing bulb
    b.add_box(cx - 0.11, ly - 0.11, cz - 0.32, cx + 0.11, ly + 0.11, cz - 0.27, mat_iron)  # bottom cup
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.add_box(cx + sx * 0.095 - 0.015, ly + sy * 0.095 - 0.015, cz - 0.29,
                      cx + sx * 0.095 + 0.015, ly + sy * 0.095 + 0.015, cz - 0.03, mat_iron)


def _build_soul_house_common(
    name,
    out_glb,
    hw, hd, wall_h, ridge_h,
    door_cx,
    k_wall, k_foundation, k_trim, k_roof, k_glass, k_shutter, k_door, k_accent,
    extra_fn,
    seed=1,
):
    """
    Shared 4-layer deep-relief SOUL cottage constructor with recessed doorway alcove,
    independent hinged `Door_Leaf` child, stone foundation, random raised wall reliefs,
    corner quoins, front/side/back windows, stepped snowy roof, and custom architectural signature!
    """
    reset_scene()
    M = get_shared_materials()
    mat_wall = M[k_wall]
    mat_foundation = M[k_foundation]
    mat_trim = M[k_trim]
    mat_roof = M[k_roof]
    mat_glass = M[k_glass]
    mat_shutter = M[k_shutter]
    mat_door = M[k_door]
    mat_accent = M[k_accent]
    mats = list(M.values())

    root = bpy.data.objects.new(f"{name}_Root", None)
    bpy.context.scene.collection.objects.link(root)

    b = PixelMeshBuilder(f"{name}_Body", mats)

    # ---- LAYER 1: STONE FOUNDATION (+0.07m proud) & STAGGERED RAISED FOUNDATION STONES ----
    found_h = 0.46
    b.add_box(-hw - 0.07, -hd - 0.07, 0.0, hw + 0.07, hd + 0.07, found_h, mat_foundation)
    rng = random.Random(seed * 101)
    for k in range(8):
        fx = -hw + 0.3 + k * ((2 * hw - 0.6) / 7.0)
        if abs(fx - door_cx) > 0.85:
            b.add_box(fx - 0.24, -hd - 0.105, 0.04 + (k % 2) * 0.18, fx + 0.24, -hd - 0.05, 0.24 + (k % 2) * 0.18, M["stone_light"])
        b.add_box(fx - 0.24, hd + 0.05, 0.06 + ((k + 1) % 2) * 0.16, fx + 0.24, hd + 0.105, 0.24 + ((k + 1) % 2) * 0.16, M["stone_light"])

    # ---- LAYER 0 & 1: MAIN WALLS WITH REAL RECESSED DOORWAY ALCOVE (ZERO Z-FIGHTING!) ----
    door_w = 1.24
    door_h = 2.24
    door_z0 = 0.22  # sits cleanly atop stone doorstep
    door_x0 = door_cx - door_w * 0.5
    door_x1 = door_cx + door_w * 0.5
    alcove_d = 0.26

    # Solid core wall behind the doorway alcove (from y = -hd + alcove_d to +hd)
    b.add_box(-hw, -hd + alcove_d, found_h - 0.02, hw, hd, wall_h, mat_wall)
    # Front wall segments left, right, and above the recessed doorway alcove
    if door_x0 > -hw + 0.05:
        b.add_box(-hw, -hd, found_h - 0.02, door_x0, -hd + alcove_d + 0.02, wall_h, mat_wall)
    if door_x1 < hw - 0.05:
        b.add_box(door_x1, -hd, found_h - 0.02, hw, -hd + alcove_d + 0.02, wall_h, mat_wall)
    b.add_box(door_x0 - 0.02, -hd, door_z0 + door_h, door_x1 + 0.02, -hd + alcove_d + 0.02, wall_h, mat_wall)

    # Warm glowing interior doorway backdrop (deep inside alcove so opening the door reveals warm cozy interior!)
    b.add_box(door_x0 + 0.02, -hd + alcove_d - 0.03, door_z0, door_x1 - 0.02, -hd + alcove_d + 0.01, door_z0 + door_h - 0.02, mat_glass)

    # Protruding Stone Doorstep (2 stepped slabs + snow edges)
    b.add_box(door_x0 - 0.26, -hd - 0.58, 0.0, door_x1 + 0.26, -hd + 0.06, 0.14, M["stone_base"])
    b.add_box(door_x0 - 0.16, -hd - 0.36, 0.12, door_x1 + 0.16, -hd + alcove_d, door_z0, M["stone_light"])
    b.add_box(door_x0 - 0.28, -hd - 0.60, 0.13, door_x0 - 0.06, -hd - 0.34, 0.20, M["snow"])
    b.add_box(door_x1 + 0.06, -hd - 0.60, 0.13, door_x1 + 0.28, -hd - 0.34, 0.20, M["snow"])

    # Proud Door Frame Jambs & Carved Header (+0.09m out)
    b.add_box(door_x0 - 0.12, -hd - 0.09, door_z0 - 0.02, door_x0 + 0.02, -hd + alcove_d, door_z0 + door_h + 0.12, mat_trim)
    b.add_box(door_x1 - 0.02, -hd - 0.09, door_z0 - 0.02, door_x1 + 0.12, -hd + alcove_d, door_z0 + door_h + 0.12, mat_trim)
    b.add_box(door_x0 - 0.18, -hd - 0.12, door_z0 + door_h - 0.01, door_x1 + 0.18, -hd + alcove_d, door_z0 + door_h + 0.18, mat_trim)
    # SOUL Trait Accent Crest Stone right above door lintel!
    b.add_box(door_cx - 0.18, -hd - 0.15, door_z0 + door_h + 0.02, door_cx + 0.18, -hd - 0.07, door_z0 + door_h + 0.24, mat_accent)

    # Random raised wall relief planks / bricks (+0.025m) to break flat surfaces
    for _ in range(14):
        rx = rng.uniform(-hw + 0.4, hw - 0.4)
        rz = rng.uniform(found_h + 0.2, wall_h - 0.4)
        if abs(rx - door_cx) < 1.0 and rz < door_z0 + door_h + 0.3:
            continue
        b.add_box(rx - 0.26, -hd - 0.026, rz - 0.09, rx + 0.26, -hd + 0.01, rz + 0.09, mat_wall)
    for _ in range(10):
        rx = rng.uniform(-hw + 0.4, hw - 0.4)
        rz = rng.uniform(found_h + 0.2, wall_h - 0.4)
        b.add_box(rx - 0.28, hd - 0.01, rz - 0.09, rx + 0.28, hd + 0.026, rz + 0.09, mat_wall)

    # ---- LAYER 2: PROUD CORNER QUOINS / TIMBER POSTS & HORIZONTAL STRINGCOURSE BEAMS ----
    for sx in (-1, 1):
        for sy in (-1, 1):
            px0 = sx * hw - 0.12
            px1 = sx * hw + 0.12
            py0 = sy * hd - 0.12
            py1 = sy * hd + 0.12
            b.add_box(px0, py0, 0.0, px1, py1, wall_h + 0.06, mat_trim)
            # Chunky corner quoin accents alternating up the pillar (+0.03m proud of post!)
            for q in range(4):
                qz = found_h + 0.15 + q * 0.72
                if qz + 0.26 < wall_h:
                    b.add_box(px0 - 0.025, py0 - 0.025, qz, px1 + 0.025, py1 + 0.025, qz + 0.24, mat_foundation)

    # Horizontal waist/eave timber stringcourse bands around all 4 sides (+0.065m proud)
    b.add_box(-hw - 0.08, -hd - 0.08, wall_h - 0.18, hw + 0.08, hd + 0.08, wall_h + 0.02, mat_trim)
    # Foundation stone water-table cap ledge
    b.add_box(-hw - 0.10, -hd - 0.10, found_h - 0.04, door_x0 - 0.12, -hd + 0.02, found_h + 0.05, M["stone_light"])
    b.add_box(door_x1 + 0.12, -hd - 0.10, found_h - 0.04, hw + 0.10, -hd + 0.02, found_h + 0.05, M["stone_light"])
    b.add_box(-hw - 0.10, hd - 0.02, found_h - 0.04, hw + 0.10, hd + 0.10, found_h + 0.05, M["stone_light"])
    b.add_box(-hw - 0.10, -hd - 0.08, found_h - 0.04, -hw + 0.02, hd + 0.08, found_h + 0.05, M["stone_light"])
    b.add_box(hw - 0.02, -hd - 0.08, found_h - 0.04, hw + 0.10, hd + 0.08, found_h + 0.05, M["stone_light"])

    # Back wall & Side wall relief windows (so 3/4 back view is rich, luminous, zero blank walls!)
    b.add_relief_window(-hw * 0.42, hd, 1.85, 1.05, 1.15, mat_glass, mat_trim, mat_shutter, M["snow"], face="+Y")
    b.add_relief_window(hw * 0.42, hd, 1.85, 1.05, 1.15, mat_glass, mat_trim, mat_shutter, M["snow"], face="+Y")
    b.add_relief_window_x(-hw, 0.0, 1.90, 1.10, 1.15, mat_glass, mat_trim, mat_shutter, M["snow"], face="-X")
    b.add_relief_window_x(hw, 0.0, 1.90, 1.10, 1.15, mat_glass, mat_trim, mat_shutter, M["snow"], face="+X")

    # ---- LAYER 3: STEPPED PIXEL ROOF + 3D SNOW + ICICLES ----
    _add_stepped_gable_roof(b, hw, hd, wall_h, ridge_h, mat_roof, mat_trim, M["snow_bright"], M["ice"], overhang=0.38, steps=9, seed=seed)

    # Custom per-house architectural details (front windows, awning, clock, chimney, lanterns, signs!)
    extra_fn(b, M, hw, hd, wall_h, ridge_h, door_cx, door_z0, door_h, root, mats)

    body_obj = b.build_object(parent=root)

    # ---- INDEPENDENT ARTICULATED `Door_Leaf` (PIVOTED AT EXACT LEFT HINGE EDGE!) ----
    # Door local coords: x in [0, door_w - 0.04], y in [-0.05, +0.05], z in [0, door_h - 0.03]
    db = PixelMeshBuilder("Door_Leaf", mats)
    dw = door_w - 0.04
    dh = door_h - 0.03
    db.add_box(0.0, -0.05, 0.0, dw, 0.05, dh, mat_door)
    # Deep recessed/raised wood door panels (+0.025m relief)
    db.add_box(0.14, -0.075, 0.18, dw - 0.14, -0.04, dh * 0.44, mat_trim)
    db.add_box(0.20, -0.088, 0.24, dw - 0.20, -0.06, dh * 0.40, mat_door)
    # Upper warm frosted door glass pane with wood mullions!
    db.add_box(0.16, -0.078, dh * 0.54, dw - 0.16, -0.04, dh - 0.18, mat_trim)
    db.add_box(0.22, -0.066, dh * 0.59, dw - 0.22, -0.04, dh - 0.24, mat_glass)
    db.add_box(dw * 0.5 - 0.025, -0.082, dh * 0.58, dw * 0.5 + 0.025, -0.04, dh - 0.22, mat_trim)
    # Iron hinge straps on left edge + 3D Brass Handle on right edge
    for hz in (0.38, dh - 0.42):
        db.add_box(0.0, -0.082, hz - 0.035, 0.28, -0.04, hz + 0.035, M["iron"])
    db.add_box(dw - 0.20, -0.09, dh * 0.46 - 0.08, dw - 0.10, -0.04, dh * 0.46 + 0.08, M["brass"])
    db.add_box(dw - 0.18, -0.15, dh * 0.46 - 0.035, dw - 0.12, -0.07, dh * 0.46 + 0.035, M["brass"])
    # Festive 3D wreath mounted directly on door!
    db.add_wreath(dw * 0.5, -0.105, dh * 0.72, 0.22, M["pine_mid"], M["berry_red"], M["ribbon_red"], face="-Y")

    # Place Door_Leaf at exact left hinge inside doorway reveal!
    db.build_object(location=(door_x0 + 0.02, -hd + 0.07, door_z0), parent=root)

    normalize_and_export_glb([root], out_glb, center_xy=True, ground_z=True)


def build_house_kindness():
    """Tiệm Bánh Quế — Kindness (Green Soul · SW): Striped bakery awning, warm display window, chimney."""
    def extra(b, M, hw, hd, wall_h, ridge_h, door_cx, door_z0, door_h, root, mats):
        # Wide Bakery Display Window on left of front facade
        b.add_relief_window(-1.35, -hd, 1.72, 1.75, 1.28, M["glass_warm"], M["wood_dark"], M["roof_green"], M["snow"], M["ribbon_red"], face="-Y", with_shutters=True)
        # Striped Red/Cream Pitched Bakery Awning over display window!
        for i in range(5):
            ay0 = -hd - 0.12 - i * 0.15
            ay1 = ay0 - 0.17
            az = 2.66 - i * 0.075
            b.add_box(-2.45, ay1, az - 0.08, -0.25, ay0, az, M["awning_red"])
        # Snow blanket on awning + wrought-iron brackets mounted cleanly outside window glass
        b.add_box(-2.42, -hd - 0.78, 2.40, -0.28, -hd - 0.10, 2.52, M["snow_bright"])
        for bx in (-2.42, -0.28):
            b.add_box(bx - 0.035, -hd - 0.72, 2.24, bx + 0.035, -hd + 0.02, 2.34, M["iron"])
            b.add_rot_box(bx, -hd - 0.34, 2.02, 0.05, 0.70, 0.05, (38, 0, 0), M["iron"])
        # Hanging Gingerbread Bakery Signboard bracket on right + articulated wind-swaying `Hanging_Sign`!
        b.add_box(hw - 0.15, -hd - 0.70, 2.95, hw + 0.02, -hd + 0.02, 3.02, M["iron"])
        sb = PixelMeshBuilder("Hanging_Sign", mats)
        sb.add_box(-0.04, -0.24, -0.55, 0.04, 0.22, -0.01, M["wood_warm"])
        sb.add_box(-0.06, -0.16, -0.43, 0.06, 0.14, -0.13, M["soul_green"])
        sb.add_box(-0.025, -0.18, -0.04, 0.025, -0.13, 0.03, M["iron"])
        sb.add_box(-0.025, 0.13, -0.04, 0.025, 0.18, 0.03, M["iron"])
        sb.build_object(location=(hw - 0.10, -hd - 0.41, 2.95), parent=root)
        # Warm glowing wall lantern next to doorway
        _add_wall_lantern(b, door_cx + 0.96, -hd, 2.25, M["iron"], M["bulb_gold"], M["snow"])
        # Tall Brick Bakery Chimney
        _add_chimney(b, -2.1, 0.75, wall_h + 0.4, wall_h + ridge_h + 0.95, M["brick_red"], M["stone_light"], M["snow_bright"])
        # Cozy porch flowerbox with evergreen sprigs under bakery window
        b.add_box(-2.15, -hd - 0.36, 0.78, -0.55, -hd - 0.04, 1.04, M["wood_dark"])
        b.add_box(-2.08, -hd - 0.32, 1.00, -0.62, -hd - 0.08, 1.16, M["pine_mid"])
        b.add_box(-1.95, -hd - 0.30, 1.12, -0.78, -hd - 0.10, 1.22, M["snow_bright"])

    out = os.path.join(MODELS_DIR, "phase4", "house_kindness.glb")
    _build_soul_house_common(
        "House_Kindness", out,
        hw=3.55, hd=2.65, wall_h=3.45, ridge_h=2.25, door_cx=1.35,
        k_wall="plaster_cream",
        k_foundation="stone_base",
        k_trim="wood_dark",
        k_roof="roof_red",
        k_glass="glass_warm",
        k_shutter="roof_green",
        k_door="wood_warm",
        k_accent="soul_green",
        extra_fn=extra, seed=11,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "building_house_kindness.png"), closeup_focus_z_ratio=0.45, closeup_zoom=0.52)


def build_house_patience():
    """Nhà Thợ Đồng Hồ — Patience (Cyan Soul · NW): Prominent 3D gable clock, cool cyan windows, bell bracket."""
    def extra(b, M, hw, hd, wall_h, ridge_h, door_cx, door_z0, door_h, root, mats):
        # Twin balanced Cyan-lit Windows flanking central doorway
        b.add_relief_window(-2.10, -hd, 1.82, 1.10, 1.24, M["glass_cyan"], M["wood_dark"], M["wood_slate"], M["snow"], face="-Y", with_shutters=True)
        b.add_relief_window(2.10, -hd, 1.82, 1.10, 1.24, M["glass_cyan"], M["wood_dark"], M["wood_slate"], M["snow"], face="-Y", with_shutters=True)
        # Signature Front Gable Clock Dormer Tower protruding boldly from front roof!
        dz0 = wall_h - 0.10
        dz1 = wall_h + 1.85
        b.add_box(-1.05, -hd - 0.42, dz0, 1.05, -hd + 0.95, dz1, M["wood_slate"])
        # Clock dormer miniature stepped roof + snow cap
        for i in range(4):
            t = i / 4.0
            b.add_box(-1.25 + t * 0.9, -hd - 0.62, dz1 + i * 0.16, 1.25 - t * 0.9, -hd + 1.05, dz1 + (i + 1) * 0.18, M["roof_blue"])
            b.add_box(-1.22 + t * 0.9, -hd - 0.64, dz1 + (i + 1) * 0.16, 1.22 - t * 0.9, -hd + 1.02, dz1 + (i + 1) * 0.16 + 0.08, M["snow_bright"])
        # 3D Brass & Porcelain Clock Face mounted proudly on dormer front!
        ccz = dz0 + 1.02
        b.add_cbox(0.0, -hd - 0.47, ccz, 1.22, 0.12, 1.22, M["brass"])
        b.add_cbox(0.0, -hd - 0.51, ccz, 1.04, 0.08, 1.04, M["wood_dark"], front_mat=M["clock_face"], front_full_uv=True)
        # Subtle cyan glowing lantern beside door
        _add_wall_lantern(b, door_cx + 0.94, -hd, 2.20, M["iron"], M["bulb_cyan"], M["snow"])
        _add_wall_lantern(b, door_cx - 0.94, -hd, 2.20, M["iron"], M["bulb_cyan"], M["snow"])
        # Stone chimney on rear-right slope
        _add_chimney(b, 2.2, 0.85, wall_h + 0.35, wall_h + ridge_h + 0.85, M["stone_base"], M["stone_light"], M["snow_bright"])

    out = os.path.join(MODELS_DIR, "phase4", "house_patience.glb")
    _build_soul_house_common(
        "House_Patience", out,
        hw=3.55, hd=2.65, wall_h=3.45, ridge_h=2.35, door_cx=0.0,
        k_wall="plaster_blue",
        k_foundation="stone_dark",
        k_trim="wood_dark",
        k_roof="roof_blue",
        k_glass="glass_cyan",
        k_shutter="wood_slate",
        k_door="wood_slate",
        k_accent="soul_cyan",
        extra_fn=extra, seed=22,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "building_house_patience.png"), closeup_focus_z_ratio=0.58, closeup_zoom=0.50)


def build_house_bravery():
    """Xưởng Vẽ Đêm Đông — Bravery (Orange Soul · SE): Warm brick studio, skylight dormer, artist palette sign."""
    def extra(b, M, hw, hd, wall_h, ridge_h, door_cx, door_z0, door_h, root, mats):
        # Extra-large Studio Gallery Window on right side of front facade
        b.add_relief_window(1.25, -hd, 1.88, 2.05, 1.62, M["glass_amber"], M["wood_dark"], M["wood_warm"], M["snow"], face="-Y", with_shutters=False)
        # Warm timber porch overhang above doorway on left
        b.add_box(door_cx - 0.95, -hd - 0.92, 2.75, door_cx + 0.95, -hd + 0.05, 2.92, M["wood_dark"])
        b.add_box(door_cx - 0.98, -hd - 0.96, 2.90, door_cx + 0.98, -hd + 0.02, 3.04, M["snow_bright"])
        for px in (door_cx - 0.84, door_cx + 0.84):
            b.add_box(px - 0.08, -hd - 0.86, 0.0, px + 0.08, -hd - 0.70, 2.78, M["wood_warm"])
            b.add_box(px - 0.12, -hd - 0.90, 0.0, px + 0.12, -hd - 0.66, 0.24, M["stone_base"])
        # Iconic Proud Glowing Roof Skylight Dormer on right front slope (referenced directly in Bravery interior!)
        sdz0 = wall_h - 0.05
        sdz1 = wall_h + 1.55
        b.add_box(0.32, -hd - 0.32, sdz0, 2.18, -hd + 1.10, sdz1, M["brick_warm"])
        b.add_relief_window(1.25, -hd - 0.32, sdz0 + 0.85, 1.32, 0.96, M["glass_amber"], M["wood_dark"], M["wood_warm"], M["snow"], face="-Y", with_shutters=False)
        for i in range(4):
            t = i / 4.0
            b.add_box(0.18 + t * 0.65, -hd - 0.52, sdz1 + i * 0.14, 2.32 - t * 0.65, -hd + 1.18, sdz1 + (i + 1) * 0.16, M["roof_amber"])
            b.add_box(0.20 + t * 0.65, -hd - 0.54, sdz1 + (i + 1) * 0.14, 2.30 - t * 0.65, -hd + 1.15, sdz1 + (i + 1) * 0.14 + 0.08, M["snow_bright"])
        # Hanging Artist Palette Signboard on wrought-iron bracket (wind-swaying `Hanging_Sign`!)
        b.add_box(-hw - 0.62, -hd + 0.10, 2.85, -hw + 0.02, -hd + 0.18, 2.92, M["iron"])
        sb = PixelMeshBuilder("Hanging_Sign", mats)
        sb.add_box(-0.23, -0.06, -0.57, 0.23, 0.06, -0.03, M["wood_light"])
        sb.add_box(-0.15, -0.10, -0.23, -0.03, 0.10, -0.13, M["ribbon_red"])
        sb.add_box(0.01, -0.10, -0.23, 0.13, 0.10, -0.13, M["soul_orange"])
        sb.add_box(-0.07, -0.10, -0.43, 0.05, 0.10, -0.33, M["soul_cyan"])
        sb.add_box(-0.16, -0.03, -0.04, -0.11, 0.03, 0.03, M["iron"])
        sb.add_box(0.11, -0.03, -0.04, 0.16, 0.03, 0.03, M["iron"])
        sb.build_object(location=(-hw - 0.35, -hd + 0.14, 2.85), parent=root)
        # Warm glowing porch lantern + tall warm brick chimney
        _add_wall_lantern(b, door_cx + 0.98, -hd, 2.22, M["iron"], M["bulb_gold"], M["snow"])
        _add_chimney(b, -2.25, 0.85, wall_h + 0.35, wall_h + ridge_h + 0.95, M["brick_warm"], M["stone_light"], M["snow_bright"])

    out = os.path.join(MODELS_DIR, "phase4", "house_bravery.glb")
    _build_soul_house_common(
        "House_Bravery", out,
        hw=3.55, hd=2.65, wall_h=3.50, ridge_h=2.35, door_cx=-1.35,
        k_wall="brick_warm",
        k_foundation="stone_base",
        k_trim="wood_dark",
        k_roof="roof_amber",
        k_glass="glass_amber",
        k_shutter="wood_warm",
        k_door="wood_light",
        k_accent="soul_orange",
        extra_fn=extra, seed=33,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "building_house_bravery.png"), closeup_focus_z_ratio=0.48, closeup_zoom=0.52)


def build_house_perseverance():
    """Thư Viện Nhỏ — Perseverance (Purple Soul · NE): Tall scholarly timber library, purple-warm windows, grand chimney."""
    def extra(b, M, hw, hd, wall_h, ridge_h, door_cx, door_z0, door_h, root, mats):
        # Tall scholarly bookshelves-feel flanking windows + upper attic oval/square study window
        b.add_relief_window(-2.05, -hd, 1.92, 1.12, 1.48, M["glass_purple"], M["wood_dark"], M["wood_plum"], M["snow"], face="-Y", with_shutters=True)
        b.add_relief_window(2.05, -hd, 1.92, 1.12, 1.48, M["glass_purple"], M["wood_dark"], M["wood_plum"], M["snow"], face="-Y", with_shutters=True)
        # Front Scholarly Attic Gable Window Dormer
        dz0 = wall_h - 0.08
        dz1 = wall_h + 1.75
        b.add_box(-0.98, -hd - 0.36, dz0, 0.98, -hd + 0.95, dz1, M["plaster_lilac"])
        b.add_relief_window(0.0, -hd - 0.36, dz0 + 0.92, 0.96, 1.05, M["glass_warm"], M["wood_dark"], M["wood_plum"], M["snow"], face="-Y", with_shutters=False)
        for i in range(4):
            t = i / 4.0
            b.add_box(-1.18 + t * 0.85, -hd - 0.56, dz1 + i * 0.16, 1.18 - t * 0.85, -hd + 1.05, dz1 + (i + 1) * 0.18, M["roof_purple"])
            b.add_box(-1.14 + t * 0.85, -hd - 0.58, dz1 + (i + 1) * 0.16, 1.14 - t * 0.85, -hd + 1.02, dz1 + (i + 1) * 0.16 + 0.08, M["snow_bright"])
        # Twin bronze wall lanterns flanking doorway
        _add_wall_lantern(b, door_cx - 0.92, -hd, 2.25, M["iron"], M["bulb_gold"], M["snow"])
        _add_wall_lantern(b, door_cx + 0.92, -hd, 2.25, M["iron"], M["bulb_gold"], M["snow"])
        # Prominent Library Chimney on left-rear slope
        _add_chimney(b, -2.25, 0.75, wall_h + 0.35, wall_h + ridge_h + 1.10, M["brick_red"], M["stone_light"], M["snow_bright"])
        # Decorative stone book-ledge beside door
        b.add_box(-2.6, -hd - 0.32, 0.46, -1.5, -hd - 0.04, 0.72, M["stone_light"])
        b.add_box(-2.4, -hd - 0.26, 0.70, -1.9, -hd - 0.08, 0.84, M["ribbon_red"])
        b.add_box(-2.3, -hd - 0.25, 0.84, -1.95, -hd - 0.09, 0.95, M["soul_purple"])

    out = os.path.join(MODELS_DIR, "phase4", "house_perseverance.glb")
    _build_soul_house_common(
        "House_Perseverance", out,
        hw=3.55, hd=2.65, wall_h=3.65, ridge_h=2.40, door_cx=0.0,
        k_wall="plaster_lilac",
        k_foundation="stone_dark",
        k_trim="wood_plum",
        k_roof="roof_purple",
        k_glass="glass_purple",
        k_shutter="wood_plum",
        k_door="wood_dark",
        k_accent="soul_purple",
        extra_fn=extra, seed=44,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "building_house_perseverance.png"), closeup_focus_z_ratio=0.52, closeup_zoom=0.52)


def build_christmas_gate():
    """
    Modular 6-Part Northern Christmas Gate (`christmas_gate.glb`):
      - Pillar_L, Pillar_R (sculpted snow-capped stone columns with top wrought-iron lanterns!)
      - Arch_Top (ornate iron arch, evergreen garland, 3D red bow, 6 emissive fairy bulbs!)
      - Leaf_L (hinged at X = -1.92), Leaf_R (hinged at X = +1.92) — true wrought-iron swinging leaves!
      - Lock_Crest (removable sculpted brass snowflake padlock!)
    """
    reset_scene()
    M = get_shared_materials()
    mats = list(M.values())

    root = bpy.data.objects.new("Christmas_Gate_Root", None)
    bpy.context.scene.collection.objects.link(root)

    pillar_x = 2.55  # center of left/right stone pillars
    pw = 1.26        # pillar width -> inner opening spans X in [-1.92, +1.92] = 3.84m wide!
    ph = 3.85

    # 1. Left & Right Stone Pillars with recessed stone panels, cornice caps & glowing top lanterns
    for side, pname in ((-1, "Pillar_L"), (1, "Pillar_R")):
        px = side * pillar_x
        pb = PixelMeshBuilder(pname, mats)
        # Stepped plinth base
        pb.add_box(px - 0.74, -0.74, 0.0, px + 0.74, 0.74, 0.32, M["stone_dark"])
        pb.add_box(px - 0.66, -0.66, 0.30, px + 0.66, 0.66, 0.62, M["stone_base"])
        # Main column shaft
        pb.add_box(px - 0.56, -0.56, 0.60, px + 0.56, 0.56, ph - 0.36, M["stone_base"])
        # Corner vertical quoins (+0.05m proud) creating recessed center stone panel on all 4 faces!
        for cx in (-1, 1):
            for cy in (-1, 1):
                pb.add_box(px + cx * 0.44 - 0.16, cy * 0.44 - 0.16, 0.62,
                           px + cx * 0.44 + 0.16, cy * 0.44 + 0.16, ph - 0.38, M["stone_light"])
        # Mid decorative stone belt
        pb.add_box(px - 0.63, -0.63, 2.05, px + 0.63, 0.63, 2.24, M["stone_light"])
        # Stepped cornice capital + snow cushion
        pb.add_box(px - 0.68, -0.68, ph - 0.38, px + 0.68, 0.68, ph - 0.16, M["stone_light"])
        pb.add_box(px - 0.76, -0.76, ph - 0.18, px + 0.76, 0.76, ph, M["stone_dark"])
        pb.add_box(px - 0.74, -0.74, ph - 0.01, px + 0.74, 0.74, ph + 0.12, M["snow_bright"])

        # Top Wrought-Iron Pillar Lantern seated solidly on stone cap!
        lz = ph + 0.10
        pb.add_box(px - 0.28, -0.28, lz, px + 0.28, 0.28, lz + 0.14, M["iron"])
        pb.add_box(px - 0.22, -0.22, lz + 0.14, px + 0.22, 0.22, lz + 0.64, M["bulb_gold"])
        for lx in (-0.23, 0.23):
            for ly in (-0.23, 0.23):
                pb.add_box(px + lx - 0.03, ly - 0.03, lz + 0.12, px + lx + 0.03, ly + 0.03, lz + 0.68, M["iron"])
        pb.add_box(px - 0.34, -0.34, lz + 0.66, px + 0.34, 0.34, lz + 0.80, M["iron"])
        pb.add_box(px - 0.22, -0.22, lz + 0.78, px + 0.22, 0.22, lz + 0.94, M["iron"])
        pb.add_box(px - 0.08, -0.08, lz + 0.92, px + 0.08, 0.08, lz + 1.08, M["brass"])
        pb.add_box(px - 0.30, -0.30, lz + 0.79, px + 0.30, 0.30, lz + 0.88, M["snow_bright"])

        # Iron Hinge Pintles mounted on inner side of each pillar
        hx = px - side * 0.60
        for hz in (0.65, 2.75):
            pb.add_box(hx - 0.08, -0.07, hz - 0.07, hx + 0.08, 0.07, hz + 0.07, M["iron"])

        pb.build_object(parent=root)

    # 2. Arch_Top — Ornate Iron Archway + Lush Continuous Evergreen Pine Garland + Giant 3D Crimson Bow + 6 Fairy Bulbs!
    ab = PixelMeshBuilder("Arch_Top", mats)
    arch_steps = 19
    arch_r = 2.52
    arch_base_z = ph - 0.28
    bulb_mats = [M["bulb_gold"], M["bulb_red"], M["bulb_gold"], M["bulb_mint"], M["bulb_gold"], M["bulb_red"]]
    for i in range(arch_steps):
        ang = math.pi * (i / (arch_steps - 1))
        ax = -math.cos(ang) * arch_r
        az = arch_base_z + math.sin(ang) * 1.92
        rot_y = math.degrees(ang - math.pi * 0.5)
        # Double continuous overlapping iron arch ribs
        ab.add_rot_box(ax, 0.0, az, 0.56, 0.24, 0.17, (0, rot_y, 0), M["iron"])
        ab.add_rot_box(ax, 0.0, az - 0.22, 0.52, 0.16, 0.10, (0, rot_y, 0), M["iron"])
        # Continuous lush blocky evergreen pine garland wrapping arch
        if 1 <= i <= arch_steps - 2:
            ab.add_rot_box(ax, 0.0, az + 0.14, 0.58, 0.40, 0.30, (0, rot_y, 0), M["pine_mid"])
            ab.add_rot_box(ax, 0.0, az + 0.30, 0.52, 0.30, 0.12, (0, rot_y, 0), M["snow_bright"])
        # 6 glowing fairy bulbs spaced across arch
        if i in (3, 6, 8, 10, 12, 15):
            bm_choice = bulb_mats[(i // 3) % len(bulb_mats)]
            ab.add_cbox(ax, -0.22, az - 0.06, 0.15, 0.15, 0.15, bm_choice)
            ab.add_cbox(ax, 0.22, az - 0.06, 0.15, 0.15, 0.15, bm_choice)

    # Giant Festive Red Ribbon Bow & Golden Star Crest at Arch Apex!
    apex_z = arch_base_z + 1.96
    ab.add_cbox(0.0, -0.22, apex_z + 0.10, 0.28, 0.20, 0.26, M["ribbon_red"])
    ab.add_rot_box(-0.34, -0.22, apex_z + 0.16, 0.46, 0.18, 0.26, (0, 18, 0), M["ribbon_red"])
    ab.add_rot_box(0.34, -0.22, apex_z + 0.16, 0.46, 0.18, 0.26, (0, -18, 0), M["ribbon_red"])
    ab.add_rot_box(-0.18, -0.20, apex_z - 0.24, 0.16, 0.10, 0.48, (0, -15, 0), M["ribbon_red"])
    ab.add_rot_box(0.18, -0.20, apex_z - 0.24, 0.16, 0.10, 0.48, (0, 15, 0), M["ribbon_red"])
    # Crown golden star above bow
    ab.add_cbox(0.0, 0.0, apex_z + 0.52, 0.34, 0.14, 0.34, M["bulb_gold"])
    ab.add_rot_box(0.0, 0.0, apex_z + 0.52, 0.34, 0.14, 0.34, (0, 45, 0), M["bulb_gold"])
    ab.build_object(parent=root)

    # 3. Independent Swinging Wrought-Iron Gate Leaves (`Leaf_L` hinged at -1.92, `Leaf_R` hinged at +1.92)
    leaf_w = 1.88  # leaves meet cleanly at x = 0 with 0.04m crisp seam!
    for side, lname in ((-1, "Leaf_L"), (1, "Leaf_R")):
        hinge_x = side * 1.92
        lb = PixelMeshBuilder(lname, mats)
        # Local X runs from 0 (hinge) toward center (-side * leaf_w)
        dir_x = -side
        x_end = dir_x * leaf_w

        # Outer frame stiles & horizontal lock rails
        lb.add_box(0.0, -0.06, 0.14, dir_x * 0.12, 0.06, 3.35, M["iron"])
        lb.add_box(x_end - dir_x * 0.12, -0.06, 0.14, x_end, 0.06, 3.68, M["iron"])
        for rz in (0.20, 0.92, 2.02, 3.05):
            lb.add_box(0.0, -0.055, rz, x_end, 0.055, rz + 0.10, M["iron"])
        # Lower solid forged kickplate panel with brass trim
        lb.add_box(dir_x * 0.10, -0.035, 0.28, x_end - dir_x * 0.10, 0.035, 0.94, M["iron"])
        lb.add_box(dir_x * 0.24, -0.055, 0.40, x_end - dir_x * 0.24, 0.055, 0.82, M["brass"])

        # Vertical forged iron picket bars rising cleanly toward center apex with gold spear tips!
        bars = 6
        for k in range(1, bars + 1):
            frac = k / (bars + 1)
            bx = dir_x * (frac * leaf_w)
            top_z = 3.22 + frac * 0.44
            lb.add_box(bx - 0.035, -0.035, 0.92, bx + 0.035, 0.035, top_z, M["iron"])
            # Spear tip finial in brass
            lb.add_cbox(bx, 0.0, top_z + 0.08, 0.09, 0.07, 0.18, M["brass"])

        # Decorative brass diamond scrollwork at mid-height
        for frac in (0.32, 0.68):
            lb.add_rot_box(dir_x * (frac * leaf_w), 0.0, 2.52, 0.26, 0.09, 0.26, (0, 45, 0), M["brass"])

        lb.build_object(location=(hinge_x, 0.0, 0.0), parent=root)

    # 4. Removable Sculpted Brass Winter Snowflake Padlock Crest (`Lock_Crest`)
    kb = PixelMeshBuilder("Lock_Crest", mats)
    # Shackle loop
    kb.add_box(-0.18, -0.05, 0.16, -0.10, 0.05, 0.44, M["brass"])
    kb.add_box(0.10, -0.05, 0.16, 0.18, 0.05, 0.44, M["brass"])
    kb.add_box(-0.18, -0.05, 0.36, 0.18, 0.05, 0.46, M["brass"])
    # Lock body + snowflake relief emblem
    kb.add_box(-0.26, -0.10, -0.26, 0.26, 0.10, 0.20, M["brass"])
    kb.add_box(-0.20, -0.13, -0.20, 0.20, 0.13, 0.14, M["wood_dark"])
    # Glowing cyan-gold snowflake keyhole relief
    kb.add_box(-0.035, -0.15, -0.16, 0.035, 0.15, 0.10, M["bulb_gold"])
    kb.add_box(-0.14, -0.15, -0.065, 0.14, 0.15, 0.005, M["bulb_gold"])
    kb.build_object(location=(0.0, -0.08, 1.85), parent=root)

    out = os.path.join(MODELS_DIR, "phase4", "christmas_gate.glb")
    normalize_and_export_glb([root], out, center_xy=True, ground_z=True)
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "building_christmas_gate.png"), closeup_focus_z_ratio=0.52, closeup_zoom=0.55)


def build_vista_houses():
    """Two rich blocky-pixel background vista cottages for Tier 3 perimeter skyline."""
    configs = [
        ("vista_house_a.glb", "Vista_House_A", 2.8, 2.2, 3.1, 2.0, "plaster_cream", "roof_red", "glass_warm", 71),
        ("vista_house_b.glb", "Vista_House_B", 2.6, 2.3, 3.6, 2.2, "plaster_blue", "roof_blue", "glass_amber", 72),
    ]
    paths = []
    for fname, name, hw, hd, wh, rh, wmat, rmat, gmat, seed in configs:
        reset_scene()
        M = get_shared_materials()
        b = PixelMeshBuilder(name, list(M.values()))
        # Foundation
        b.add_box(-hw - 0.06, -hd - 0.06, 0.0, hw + 0.06, hd + 0.06, 0.42, M["stone_base"])
        # Main body + corner posts
        b.add_box(-hw, -hd, 0.40, hw, hd, wh, M[wmat])
        for sx in (-1, 1):
            for sy in (-1, 1):
                b.add_box(sx * hw - 0.11, sy * hd - 0.11, 0.0, sx * hw + 0.11, sy * hd + 0.11, wh + 0.05, M["wood_dark"])
        # Glowing relief windows on front, back, and sides
        b.add_relief_window(-1.1, -hd, 1.8, 0.95, 1.10, M[gmat], M["wood_dark"], M["wood_warm"], M["snow"], face="-Y", with_shutters=True)
        b.add_relief_window(1.1, -hd, 1.8, 0.95, 1.10, M[gmat], M["wood_dark"], M["wood_warm"], M["snow"], face="-Y", with_shutters=True)
        b.add_relief_window(0.0, hd, 1.8, 1.10, 1.10, M[gmat], M["wood_dark"], M["wood_warm"], M["snow"], face="+Y", with_shutters=False)
        b.add_relief_window_x(-hw, 0.0, 1.8, 0.95, 1.05, M[gmat], M["wood_dark"], M["wood_warm"], M["snow"], face="-X")
        b.add_relief_window_x(hw, 0.0, 1.8, 0.95, 1.05, M[gmat], M["wood_dark"], M["wood_warm"], M["snow"], face="+X")
        # Snowy stepped roof & brick chimney
        _add_stepped_gable_roof(b, hw, hd, wh, rh, M[rmat], M["wood_dark"], M["snow_bright"], M["ice"], overhang=0.34, steps=7, seed=seed)
        _add_chimney(b, 1.35, 0.55, wh + 0.3, wh + rh + 0.85, M["brick_red"], M["stone_light"], M["snow_bright"])

        obj = b.build_object()
        out = os.path.join(MODELS_DIR, "shared", fname)
        normalize_and_export_glb([obj], out, center_xy=True, ground_z=True)
        paths.append(out)
    return paths


def build_all_buildings():
    print("\n=== BUILDING PHASE 4 BUILDINGS & GATE ===")
    build_house_kindness()
    build_house_patience()
    build_house_bravery()
    build_house_perseverance()
    build_christmas_gate()
    vista_paths = build_vista_houses()
    render_glb_3view_preview(vista_paths[0], os.path.join(PREVIEWS_DIR, "building_vista_houses.png"), closeup_focus_z_ratio=0.52, closeup_zoom=0.55)


if __name__ == "__main__":
    build_all_buildings()
