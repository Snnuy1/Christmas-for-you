"""
build_npcs.py — 7 Unique Articulated Blocky-Pixel Characters (ZERO Reskins!):
  0. player_traveler.glb     — Người Lữ Hành Đêm Đông (Determination Soul Heart)
  1. npc_ba_cu_may.glb       — Bà Cụ Mây (Tiệm Bánh Quế · Kindness)
  2. npc_cau_hoa_si.glb      — Cậu Họa Sĩ (Xưởng Vẽ · Bravery)
  3. npc_tho_dong_ho.glb     — Bác Thợ Đồng Hồ (Trụ Đồng Hồ · Patience)
  4. npc_ong_lao_thu_vien.glb— Ông Lão Thư Viện (Thư Viện Nhỏ · Perseverance)
  5. npc_nguoi_tuyet.glb     — Người Tuyết Quảng Trường (Waving Stick Arms!)
  6. npc_nguoi_gui_thu.glb   — Người Gửi Thư (Phase 5 Quiet Christmas Garden)

Rigging Hierarchy (Every character uses exact anatomical pivots for Three.js):
  Root (0, 0, 0)
   ├── Torso (chest, coat/apron/cloak, belt, scarf collar)
   │    ├── Scarf (optional separate flowing scarf tails)
   │    ├── Head (pivoted at exact neck joint!)
   │    │    ├── Hair (3D layered bangs, sideburns, back hair / bun / beard)
   │    │    └── Hat (beanie, beret, fedora, scholar cap, top hat)
   │    ├── Arm_L (pivoted at exact left shoulder joint!)
   │    │    └── Held_Item_L (optional)
   │    └── Arm_R (pivoted at exact right shoulder joint!)
   │         └── Held_Item (signature prop!)
   ├── Leg_L (pivoted at exact left hip joint!)
   └── Leg_R (pivoted at exact right hip joint!)
"""

import os
import math
import bpy
from mathutils import Vector

from common_utils import (
    PX, MODELS_DIR, PREVIEWS_DIR,
    reset_scene, get_shared_materials, make_pixel_material, make_face_skin_only_material,
    PixelMeshBuilder, normalize_and_export_glb, render_glb_3view_preview, render_npc_expression_sheet,
)


def _new_empty(name, loc=(0, 0, 0), parent=None):
    em = bpy.data.objects.new(name, None)
    em.location = Vector(loc)
    bpy.context.scene.collection.objects.link(em)
    if parent is not None:
        em.parent = parent
    return em


def _build_humanoid_rig(
    char_name,
    out_glb,
    total_h=1.80,
    skin_hex="#f6d4b6",
    eye_hex="#231c24",
    blush_hex="#e89494",
    brow_hex="#4a3022",
    smile="warm",
    make_mats_fn=None,
    torso_fn=None,
    head_fn=None,
    hair_fn=None,
    hat_fn=None,
    scarf_fn=None,
    arm_l_fn=None,
    arm_r_fn=None,
    held_fn=None,
    legs_fn=None,
):
    """
    Shared anatomical articulated blocky-pixel character constructor.
    Every joint overlaps its parent by 0.015m-0.025m so ZERO air gaps appear during animation!
    """
    reset_scene()
    M = get_shared_materials()
    mat_skin = make_pixel_material(f"skin_{char_name}", skin_hex, "solid", 0.025, roughness=0.86)
    mat_face = make_face_skin_only_material(f"face_{char_name}", skin_hex, blush_hex, brow_hex)
    mat_eye = make_pixel_material(f"eye_{char_name}", eye_hex, "solid", 0.015, roughness=0.32)
    mat_eye_hi = make_pixel_material(f"eye_hi_{char_name}", "#ffffff", "solid", 0.01, roughness=0.25, emission_hex="#ffffff", emission_strength=0.4)
    mat_eyelid = make_pixel_material(f"lid_{char_name}", "#4b3532", "solid", 0.02, roughness=0.76)
    mat_lip = make_pixel_material(f"lip_{char_name}", "#9c484c", "solid", 0.02, roughness=0.72)
    mat_mouth_in = make_pixel_material(f"mouth_in_{char_name}", "#451920", "solid", 0.02, roughness=0.85)
    mat_tongue = make_pixel_material(f"tongue_{char_name}", "#d46c72", "solid", 0.02, roughness=0.75)
    mat_teeth = make_pixel_material(f"teeth_{char_name}", "#fbf7f0", "solid", 0.01, roughness=0.55)
    M["skin"] = mat_skin
    M["face"] = mat_face
    M["eye_dark"] = mat_eye
    M["eye_hi"] = mat_eye_hi
    M["eyelid"] = mat_eyelid
    M["lip"] = mat_lip
    M["mouth_in"] = mat_mouth_in
    M["tongue"] = mat_tongue
    M["teeth"] = mat_teeth
    if make_mats_fn:
        M.update(make_mats_fn(M))
    mats = list(M.values())

    # Scale factor relative to 1.80m standard height
    s = total_h / 1.80

    # Anatomical vertical landmarks (meters, bottom of boots at z = 0.0)
    hip_z = 0.66 * s
    torso_h = 0.58 * s
    shoulder_z = hip_z + torso_h - 0.09 * s
    neck_z = hip_z + torso_h
    head_s = 0.44 * s  # adorable readable blocky-pixel head proportion!

    root = _new_empty("Root", (0, 0, 0))

    # 1. TORSO (origin at hip_z)
    torso_piv = _new_empty("Torso", (0, 0, hip_z), parent=root)
    tb = PixelMeshBuilder("Torso_Mesh", mats)
    torso_fn(tb, M, s, torso_h)
    tb.build_object(parent=torso_piv)

    # Optional Scarf child of Torso
    if scarf_fn:
        sb = PixelMeshBuilder("Scarf", mats)
        scarf_fn(sb, M, s, torso_h)
        sb.build_object(parent=torso_piv)

    # 2. HEAD (pivoted at exact neck joint: (0, 0, torso_h) relative to Torso)
    head_piv = _new_empty("Head", (0, 0, torso_h), parent=torso_piv)
    hb = PixelMeshBuilder("Head_Mesh", mats)
    # Short neck post embedded 0.03m into torso AND 0.03m into head (ZERO gap!)
    hb.add_cbox(0.0, 0.0, 0.01 * s, 0.16 * s, 0.16 * s, 0.12 * s, mat_skin)
    # Head block with crisp 16x16 pixel face on front (-Y)
    hb.add_box(
        -head_s * 0.5, -head_s * 0.48, 0.04 * s,
        head_s * 0.5, head_s * 0.48, 0.04 * s + head_s,
        mat_skin, front_mat=mat_face, front_full_uv=True
    )
    # Cute 3D pixel ears on sides
    for side in (-1, 1):
        hb.add_cbox(side * (head_s * 0.5 + 0.025 * s), 0.01 * s, 0.04 * s + head_s * 0.46, 0.06 * s, 0.08 * s, 0.11 * s, mat_skin)
    if head_fn:
        head_fn(hb, M, s, head_s)
    hb.build_object(parent=head_piv)

    # ---- MANDATORY 5 INDEPENDENT 3D FACIAL EXPRESSION MESHES ON `Head` ----
    # Front face plane sits at y = -head_s * 0.48; every expression block embeds 0.006m into face
    # and protrudes +0.018m..+0.024m forward (ZERO Z-fighting, ZERO air gap!)
    fy = -head_s * 0.48
    ez = 0.04 * s + head_s * 0.54
    ex_off = head_s * 0.23
    mz = 0.04 * s + head_s * 0.21

    # 1. Eyes_Open (3D dark pupil voxel + bright white sparkle catchlight!)
    eo = PixelMeshBuilder("Eyes_Open", mats)
    for side in (-1, 1):
        ex = side * ex_off
        eo.add_box(ex - 0.036 * s, fy - 0.020 * s, ez - 0.042 * s, ex + 0.036 * s, fy + 0.006 * s, ez + 0.042 * s, mat_eye)
        # Sparkling upper-left white highlight voxel protruding +0.006m proud of pupil!
        eo.add_box(ex - 0.028 * s, fy - 0.026 * s, ez + 0.008 * s, ex - 0.002 * s, fy - 0.016 * s, ez + 0.034 * s, mat_eye_hi)
    eo.build_object(parent=head_piv)

    # 2. Eyes_Closed (3D cozy horizontal blinking eyelids!)
    ec = PixelMeshBuilder("Eyes_Closed", mats)
    for side in (-1, 1):
        ex = side * ex_off
        ec.add_box(ex - 0.044 * s, fy - 0.020 * s, ez - 0.014 * s, ex + 0.044 * s, fy + 0.006 * s, ez + 0.010 * s, mat_eyelid)
        # Subtle curved outer lash block
        ec.add_box(ex + side * 0.028 * s, fy - 0.019 * s, ez - 0.024 * s, ex + side * 0.050 * s, fy + 0.006 * s, ez - 0.006 * s, mat_eyelid)
    ec.build_object(parent=head_piv)

    # 3. Mouth_Closed (Default resting expression — crisp 3D smile/calm lip!)
    mc = PixelMeshBuilder("Mouth_Closed", mats)
    if smile == "grin":
        mc.add_box(-0.068 * s, fy - 0.019 * s, mz - 0.016 * s, 0.068 * s, fy + 0.006 * s, mz + 0.014 * s, mat_lip)
        mc.add_box(-0.050 * s, fy - 0.022 * s, mz - 0.006 * s, 0.050 * s, fy - 0.012 * s, mz + 0.012 * s, mat_teeth)
        for side in (-1, 1):
            mc.add_box(side * 0.060 * s, fy - 0.019 * s, mz + 0.006 * s, side * 0.084 * s, fy + 0.006 * s, mz + 0.024 * s, mat_lip)
    elif smile == "calm":
        mc.add_box(-0.052 * s, fy - 0.019 * s, mz - 0.012 * s, 0.052 * s, fy + 0.006 * s, mz + 0.012 * s, mat_lip)
    else:  # warm / gentle
        mw = 0.056 * s if smile == "warm" else 0.046 * s
        mc.add_box(-mw, fy - 0.019 * s, mz - 0.013 * s, mw, fy + 0.006 * s, mz + 0.011 * s, mat_lip)
        for side in (-1, 1):
            mc.add_box(side * (mw - 0.006 * s), fy - 0.019 * s, mz + 0.004 * s, side * (mw + 0.020 * s), fy + 0.006 * s, mz + 0.022 * s, mat_lip)
    mc.build_object(parent=head_piv)

    # 4. Mouth_Open_Small (Soft speaking syllable — neat 3D small open mouth!)
    ms = PixelMeshBuilder("Mouth_Open_Small", mats)
    ms.add_box(-0.050 * s, fy - 0.020 * s, mz - 0.026 * s, 0.050 * s, fy + 0.006 * s, mz + 0.024 * s, mat_lip)
    ms.add_box(-0.036 * s, fy - 0.023 * s, mz - 0.018 * s, 0.036 * s, fy - 0.012 * s, mz + 0.016 * s, mat_mouth_in)
    ms.add_box(-0.022 * s, fy - 0.024 * s, mz - 0.018 * s, 0.022 * s, fy - 0.016 * s, mz - 0.004 * s, mat_tongue)
    ms.build_object(parent=head_piv)

    # 5. Mouth_Open_Wide (Expressive loud/open syllable — clear wide 3D mouth with teeth & tongue!)
    mw_b = PixelMeshBuilder("Mouth_Open_Wide", mats)
    mw_b.add_box(-0.072 * s, fy - 0.021 * s, mz - 0.044 * s, 0.072 * s, fy + 0.006 * s, mz + 0.032 * s, mat_lip)
    mw_b.add_box(-0.056 * s, fy - 0.024 * s, mz - 0.034 * s, 0.056 * s, fy - 0.012 * s, mz + 0.024 * s, mat_mouth_in)
    mw_b.add_box(-0.044 * s, fy - 0.026 * s, mz + 0.010 * s, 0.044 * s, fy - 0.018 * s, mz + 0.024 * s, mat_teeth)
    mw_b.add_box(-0.036 * s, fy - 0.026 * s, mz - 0.034 * s, 0.036 * s, fy - 0.018 * s, mz - 0.014 * s, mat_tongue)
    mw_b.build_object(parent=head_piv)

    if hair_fn:
        hair_b = PixelMeshBuilder("Hair", mats)
        hair_fn(hair_b, M, s, head_s)
        hair_b.build_object(parent=head_piv)

    if hat_fn:
        hat_b = PixelMeshBuilder("Hat", mats)
        hat_fn(hat_b, M, s, head_s)
        hat_b.build_object(parent=head_piv)

    # 3. ARMS (pivoted at exact left/right shoulder joints!)
    sh_x = 0.30 * s
    sh_local_z = shoulder_z - hip_z
    arm_l_piv = _new_empty("Arm_L", (-sh_x, 0, sh_local_z), parent=torso_piv)
    alb = PixelMeshBuilder("Arm_L_Mesh", mats)
    arm_l_fn(alb, M, s)
    alb.build_object(parent=arm_l_piv)

    arm_r_piv = _new_empty("Arm_R", (sh_x, 0, sh_local_z), parent=torso_piv)
    arb = PixelMeshBuilder("Arm_R_Mesh", mats)
    arm_r_fn(arb, M, s)
    arb.build_object(parent=arm_r_piv)

    if held_fn:
        held_fn(arm_l_piv, arm_r_piv, torso_piv, M, mats, s)

    # 4. LEGS (pivoted at exact left/right hip joints!)
    leg_x = 0.125 * s
    leg_l_piv = _new_empty("Leg_L", (-leg_x, 0, hip_z), parent=root)
    llb = PixelMeshBuilder("Leg_L_Mesh", mats)
    legs_fn(llb, M, s, hip_z, side=-1)
    llb.build_object(parent=leg_l_piv)

    leg_r_piv = _new_empty("Leg_R", (leg_x, 0, hip_z), parent=root)
    lrb = PixelMeshBuilder("Leg_R_Mesh", mats)
    legs_fn(lrb, M, s, hip_z, side=1)
    lrb.build_object(parent=leg_r_piv)

    normalize_and_export_glb([root], out_glb, center_xy=True, ground_z=True)


def _std_arm(b, s, mat_sleeve, mat_cuff, mat_glove, len_m=0.52, w_m=0.16, side=1):
    """Builds an articulated blocky arm descending from shoulder pivot (0,0,0) with embedded cap."""
    L = len_m * s
    W = w_m * s
    # Rounded-step shoulder cap overlapping torso slightly toward center
    b.add_box(-W * 0.55, -W * 0.52, -L * 0.78, W * 0.55, W * 0.52, 0.06 * s, mat_sleeve)
    # Fluffy/folded cuff
    b.add_box(-W * 0.62, -W * 0.60, -L * 0.86, W * 0.62, W * 0.60, -L * 0.72, mat_cuff)
    # Mitten/glove hand
    b.add_box(-W * 0.48, -W * 0.48, -L, W * 0.48, W * 0.48, -L * 0.82, mat_glove)


def _std_leg(b, s, hip_z, mat_pants, mat_boot, mat_boot_trim):
    """Builds an articulated leg descending from hip pivot (0,0,0) right down to boot sole (-hip_z)."""
    W = 0.19 * s
    # Upper leg overlapping hip slightly (+0.04m)
    b.add_box(-W * 0.5, -W * 0.52, -hip_z * 0.64, W * 0.5, W * 0.52, 0.04 * s, mat_pants)
    # Boot cuff (+0.025m proud)
    b.add_box(-W * 0.58, -W * 0.58, -hip_z * 0.72, W * 0.58, W * 0.58, -hip_z * 0.56, mat_boot_trim)
    # Boot body & slightly protruding toe box (-Y front!)
    b.add_box(-W * 0.54, -W * 0.72, -hip_z, W * 0.54, W * 0.54, -hip_z * 0.68, mat_boot)


# ==================== 0. PLAYER: DETERMINATION TRAVELER ====================
def build_player_traveler():
    def make_mats(_M):
        return {
            "coat": make_pixel_material("p_coat", "#efe3cf", "fabric_knit", 0.04, "#d9c6ab", roughness=0.86),
            "fur": make_pixel_material("p_fur", "#faf6ef", "snow", 0.03, roughness=0.92),
            "scarf": make_pixel_material("p_scarf", "#c92c3c", "fabric_knit", 0.04, "#961e2b", roughness=0.84),
            "hair": make_pixel_material("p_hair", "#4a3022", "solid", 0.05, roughness=0.84),
            "pants": make_pixel_material("p_pants", "#333a4f", "solid", 0.04, roughness=0.86),
            "boot": make_pixel_material("p_boot", "#5c3926", "solid", 0.05, roughness=0.78),
            "glove": make_pixel_material("p_glove", "#b82e3b", "fabric_knit", 0.04, roughness=0.85),
        }

    def torso(b, M, s, th):
        b.add_box(-0.24 * s, -0.15 * s, -0.06 * s, 0.24 * s, 0.15 * s, th, M["coat"])
        b.add_box(-0.26 * s, -0.17 * s, -0.10 * s, 0.26 * s, 0.17 * s, 0.04 * s, M["fur"])
        b.add_box(-0.04 * s, -0.175 * s, 0.04 * s, 0.04 * s, -0.14 * s, th - 0.06 * s, M["fur"])
        for bz in (0.14, 0.28, 0.42):
            b.add_cbox(0.0, -0.185 * s, bz * s, 0.11 * s, 0.035 * s, 0.035 * s, M["wood_dark"])
        b.add_box(-0.18 * s, 0.14 * s, 0.10 * s, 0.18 * s, 0.27 * s, 0.48 * s, M["boot"])
        b.add_box(-0.19 * s, 0.15 * s, 0.36 * s, 0.19 * s, 0.29 * s, 0.46 * s, M["scarf"])
        b.add_cbox(0.0, 0.295 * s, 0.36 * s, 0.07 * s, 0.03 * s, 0.07 * s, M["brass"])

    def scarf(b, M, s, th):
        b.add_box(-0.25 * s, -0.19 * s, th - 0.08 * s, 0.25 * s, 0.19 * s, th + 0.05 * s, M["scarf"])
        # Draped off-center right chest tail so glowing Red Determination Heart sits cleanly in center!
        b.add_box(0.10 * s, -0.21 * s, th - 0.34 * s, 0.21 * s, -0.155 * s, th - 0.04 * s, M["scarf"])
        b.add_box(0.095 * s, -0.21 * s, th - 0.38 * s, 0.215 * s, -0.155 * s, th - 0.32 * s, M["ribbon_gold"])
        b.add_rot_box(-0.14 * s, 0.19 * s, th - 0.22 * s, 0.11 * s, 0.05 * s, 0.28 * s, (14, 0, -8), M["scarf"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.54, -hs * 0.46, 0.04 * s + hs * 0.68, hs * 0.54, hs * 0.54, 0.04 * s + hs + 0.05 * s, M["hair"])
        b.add_box(-hs * 0.54, hs * 0.18, 0.02 * s, hs * 0.54, hs * 0.55, 0.04 * s + hs * 0.85, M["hair"])
        for side in (-1, 1):
            b.add_box(side * hs * 0.44, -hs * 0.52, 0.04 * s + hs * 0.24, side * hs * 0.55, hs * 0.25, 0.04 * s + hs * 0.85, M["hair"])
        b.add_box(-hs * 0.46, -hs * 0.54, 0.04 * s + hs * 0.72, -hs * 0.04, -hs * 0.44, 0.04 * s + hs * 0.96, M["hair"])
        b.add_box(hs * 0.06, -hs * 0.54, 0.04 * s + hs * 0.76, hs * 0.46, -hs * 0.44, 0.04 * s + hs * 0.96, M["hair"])

    def hat(b, M, s, hs):
        hz = 0.04 * s + hs * 0.86
        b.add_box(-hs * 0.58, -hs * 0.58, hz - 0.04 * s, hs * 0.58, hs * 0.58, hz + 0.09 * s, M["fur"])
        b.add_box(-hs * 0.50, -hs * 0.50, hz + 0.07 * s, hs * 0.50, hs * 0.50, hz + 0.22 * s, M["scarf"])
        b.add_box(-hs * 0.34, -hs * 0.34, hz + 0.20 * s, hs * 0.34, hs * 0.34, hz + 0.32 * s, M["scarf"])
        b.add_cbox(0.0, 0.04 * s, hz + 0.37 * s, 0.14 * s, 0.14 * s, 0.14 * s, M["fur"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        hb = PixelMeshBuilder("Held_Item", mats)
        px = 0.042 * s
        coords = [
            (-1, 2), (1, 2),
            (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1),
            (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0),
            (-1, -1), (0, -1), (1, -1),
            (0, -2),
        ]
        for gx, gz in coords:
            hb.add_cbox(gx * px, 0.0, gz * px, px * 1.04, px * 1.25, px * 1.04, M["soul_red"])
        hb.build_object(location=(0.0, -0.28 * s, 0.30 * s), parent=torso_piv)

    out = os.path.join(MODELS_DIR, "npcs", "player_traveler.glb")
    _build_humanoid_rig(
        "Player_Traveler", out, total_h=1.78,
        skin_hex="#f7d6ba", eye_hex="#231c24", blush_hex="#e88c92", brow_hex="#4a3022", smile="warm",
        make_mats_fn=make_mats,
        torso_fn=torso, hair_fn=hair, hat_fn=hat, scarf_fn=scarf,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["coat"], M["fur"], M["glove"], side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["coat"], M["fur"], M["glove"], side=1),
        held_fn=held,
        legs_fn=lambda b, M, s, hz, side: _std_leg(b, s, hz, M["pants"], M["boot"], M["fur"]),
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_player_traveler.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


# ==================== 1. NPC: BÀ CỤ MÂY (KINDNESS · BAKERY) ====================
def build_npc_ba_cu_may():
    def make_mats(_M):
        return {
            "sweater": make_pixel_material("may_sweater", "#387556", "fabric_knit", 0.04, "#23523a", roughness=0.88),
            "apron": make_pixel_material("may_apron", "#f6efe1", "solid", 0.03, roughness=0.88),
            "shawl": make_pixel_material("may_shawl", "#9e3440", "plaid", 0.04, "#c98b44", roughness=0.86),
            "hair": make_pixel_material("may_hair", "#d8dce6", "solid", 0.04, roughness=0.84),
            "skirt": make_pixel_material("may_skirt", "#4b383d", "fabric_knit", 0.04, "#332529", roughness=0.88),
            "shoe": make_pixel_material("may_shoe", "#3b2722", "solid", 0.04, roughness=0.82),
        }

    def torso(b, M, s, th):
        b.add_box(-0.24 * s, -0.15 * s, 0.0, 0.24 * s, 0.15 * s, th, M["sweater"])
        b.add_box(-0.18 * s, -0.175 * s, 0.02 * s, 0.18 * s, -0.14 * s, th - 0.10 * s, M["apron"])
        b.add_box(-0.25 * s, -0.175 * s, -0.16 * s, 0.25 * s, 0.16 * s, 0.10 * s, M["skirt"])
        b.add_box(-0.19 * s, -0.195 * s, -0.14 * s, 0.19 * s, -0.15 * s, 0.10 * s, M["apron"])
        b.add_box(-0.11 * s, -0.21 * s, 0.08 * s, 0.11 * s, -0.18 * s, 0.22 * s, M["apron"])
        b.add_box(-0.255 * s, -0.18 * s, 0.16 * s, 0.255 * s, 0.18 * s, 0.22 * s, M["apron"])
        b.add_cbox(0.0, 0.205 * s, 0.19 * s, 0.18 * s, 0.06 * s, 0.10 * s, M["apron"])

    def scarf(b, M, s, th):
        b.add_box(-0.29 * s, -0.19 * s, th - 0.15 * s, 0.29 * s, 0.20 * s, th + 0.03 * s, M["shawl"])
        b.add_box(-0.22 * s, 0.16 * s, th - 0.30 * s, 0.22 * s, 0.22 * s, th - 0.10 * s, M["shawl"])
        b.add_cbox(0.0, -0.205 * s, th - 0.07 * s, 0.08 * s, 0.03 * s, 0.08 * s, M["brass"])

    def head_extra(b, M, s, hs):
        gz = 0.04 * s + hs * 0.54
        gy = -hs * 0.552  # Cleanly OUTSIDE 3D Eyes_Open (ZERO clipping!)
        for side in (-1, 1):
            gx = side * hs * 0.23
            b.add_cbox(gx, gy, gz + 0.054 * s, 0.12 * s, 0.022 * s, 0.018 * s, M["brass"])
            b.add_cbox(gx, gy, gz - 0.054 * s, 0.12 * s, 0.022 * s, 0.018 * s, M["brass"])
            b.add_cbox(gx - 0.056 * s, gy, gz, 0.018 * s, 0.022 * s, 0.12 * s, M["brass"])
            b.add_cbox(gx + 0.056 * s, gy, gz, 0.018 * s, 0.022 * s, 0.12 * s, M["brass"])
        b.add_cbox(0.0, gy, gz + 0.01 * s, 0.07 * s, 0.022 * s, 0.018 * s, M["brass"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.54, -hs * 0.44, 0.04 * s + hs * 0.68, hs * 0.54, hs * 0.55, 0.04 * s + hs + 0.05 * s, M["hair"])
        b.add_box(-hs * 0.54, 0.0, 0.04 * s + hs * 0.18, hs * 0.54, hs * 0.56, 0.04 * s + hs * 0.85, M["hair"])
        b.add_box(-hs * 0.48, -hs * 0.53, 0.04 * s + hs * 0.72, -hs * 0.04, -hs * 0.44, 0.04 * s + hs * 0.96, M["hair"])
        b.add_box(hs * 0.04, -hs * 0.53, 0.04 * s + hs * 0.72, hs * 0.48, -hs * 0.44, 0.04 * s + hs * 0.96, M["hair"])
        b.add_cbox(0.0, hs * 0.62, 0.04 * s + hs * 0.84, 0.28 * s, 0.24 * s, 0.24 * s, M["hair"])
        b.add_cbox(0.0, hs * 0.51, 0.04 * s + hs * 0.84, 0.30 * s, 0.06 * s, 0.26 * s, M["soul_green"])
        b.add_cbox(0.0, hs * 0.74, 0.04 * s + hs * 0.90, 0.14 * s, 0.06 * s, 0.08 * s, M["ribbon_gold"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        hb = PixelMeshBuilder("Held_Item", mats)
        hb.add_box(-0.22 * s, -0.34 * s, -0.02 * s, 0.22 * s, -0.04 * s, 0.03 * s, M["wood_light"])
        hb.add_cbox(-0.04 * s, -0.20 * s, 0.11 * s, 0.17 * s, 0.17 * s, 0.16 * s, M["copper"])
        hb.add_cbox(-0.04 * s, -0.20 * s, 0.21 * s, 0.10 * s, 0.10 * s, 0.05 * s, M["brass"])
        hb.add_rot_box(-0.15 * s, -0.20 * s, 0.14 * s, 0.09 * s, 0.04 * s, 0.04 * s, (0, -35, 0), M["copper"])
        hb.add_cbox(0.06 * s, -0.20 * s, 0.12 * s, 0.06 * s, 0.04 * s, 0.11 * s, M["copper"])
        hb.add_cbox(0.13 * s, -0.18 * s, 0.07 * s, 0.08 * s, 0.08 * s, 0.09 * s, M["paper"])
        hb.build_object(location=(0.0, -0.12 * s, 0.16 * s), parent=torso_piv)

    def legs(b, M, s, hz, side):
        W = 0.21 * s
        b.add_box(-W * 0.56, -W * 0.56, -hz * 0.78, W * 0.56, W * 0.56, 0.05 * s, M["skirt"])
        b.add_box(-W * 0.44, -W * 0.66, -hz, W * 0.44, W * 0.44, -hz * 0.74, M["shoe"])

    out = os.path.join(MODELS_DIR, "npcs", "npc_ba_cu_may.glb")
    _build_humanoid_rig(
        "NPC_Ba_Cu_May", out, total_h=1.68,
        skin_hex="#f5d2b5", eye_hex="#262028", blush_hex="#e68c94", brow_hex="#c6cad4", smile="gentle",
        make_mats_fn=make_mats,
        torso_fn=torso, head_fn=head_extra, hair_fn=hair, scarf_fn=scarf,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["sweater"], M["apron"], M["skin"], len_m=0.48, side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["sweater"], M["apron"], M["skin"], len_m=0.48, side=1),
        held_fn=held, legs_fn=legs,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_ba_cu_may.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


# ==================== 2. NPC: CẬU HỌA SĨ (BRAVERY · ART STUDIO) ====================
def build_npc_cau_hoa_si():
    def make_mats(_M):
        return {
            "jacket": make_pixel_material("art_jacket", "#d46c2e", "solid", 0.05, roughness=0.84),
            "turtle": make_pixel_material("art_turtle", "#efe6d5", "fabric_knit", 0.03, "#d6c8b0", roughness=0.88),
            "beret": make_pixel_material("art_beret", "#4d2c28", "fabric_knit", 0.04, "#331b18", roughness=0.88),
            "hair": make_pixel_material("art_hair", "#8f4a24", "solid", 0.05, roughness=0.84),
            "pants": make_pixel_material("art_pants", "#2c313f", "solid", 0.04, roughness=0.86),
            "bag": make_pixel_material("art_bag", "#6b422a", "solid", 0.05, roughness=0.80),
        }

    def torso(b, M, s, th):
        b.add_box(-0.22 * s, -0.14 * s, 0.0, 0.22 * s, 0.14 * s, th, M["turtle"])
        b.add_box(-0.25 * s, -0.165 * s, -0.05 * s, -0.08 * s, 0.16 * s, th - 0.02 * s, M["jacket"])
        b.add_box(0.08 * s, -0.165 * s, -0.05 * s, 0.25 * s, 0.16 * s, th - 0.02 * s, M["jacket"])
        b.add_box(-0.25 * s, 0.02 * s, -0.05 * s, 0.25 * s, 0.165 * s, th - 0.02 * s, M["jacket"])
        b.add_box(-0.15 * s, -0.15 * s, th - 0.05 * s, 0.15 * s, 0.15 * s, th + 0.06 * s, M["turtle"])
        b.add_rot_box(0.0, -0.175 * s, th * 0.5, 0.56 * s, 0.03 * s, 0.06 * s, (0, 42, 0), M["bag"])
        b.add_box(-0.29 * s, -0.06 * s, -0.04 * s, -0.18 * s, 0.16 * s, 0.20 * s, M["bag"])
        b.add_rot_box(-0.24 * s, 0.12 * s, 0.28 * s, 0.08 * s, 0.08 * s, 0.36 * s, (18, -14, 0), M["paper"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.55, -hs * 0.50, 0.04 * s + hs * 0.68, hs * 0.55, hs * 0.56, 0.04 * s + hs + 0.05 * s, M["hair"])
        b.add_box(-hs * 0.54, hs * 0.14, 0.02 * s, hs * 0.54, hs * 0.58, 0.04 * s + hs * 0.84, M["hair"])
        b.add_rot_box(-0.12 * s, -hs * 0.53, 0.04 * s + hs * 0.84, 0.20 * s, 0.08 * s, 0.16 * s, (0, 16, 0), M["hair"])
        b.add_rot_box(0.08 * s, -hs * 0.53, 0.04 * s + hs * 0.85, 0.20 * s, 0.08 * s, 0.14 * s, (0, -20, 0), M["hair"])
        for side in (-1, 1):
            b.add_box(side * hs * 0.46, -hs * 0.48, 0.04 * s + hs * 0.22, side * hs * 0.56, hs * 0.24, 0.04 * s + hs * 0.82, M["hair"])

    def hat(b, M, s, hs):
        hz = 0.04 * s + hs - 0.025 * s  # Snugly seated into hair crown — ZERO air gap!
        b.add_rot_box(0.04 * s, 0.02 * s, hz + 0.05 * s, hs * 1.28, hs * 1.22, 0.14 * s, (-6, 12, 0), M["beret"])
        b.add_rot_box(0.05 * s, 0.02 * s, hz + 0.13 * s, hs * 0.86, hs * 0.82, 0.07 * s, (-6, 12, 0), M["beret"])
        b.add_rot_box(0.07 * s, 0.02 * s, hz + 0.19 * s, 0.05 * s, 0.05 * s, 0.09 * s, (-6, 12, 0), M["beret"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        pb = PixelMeshBuilder("Held_Item_L", mats)
        pb.add_box(-0.18 * s, -0.22 * s, -0.02 * s, 0.12 * s, 0.08 * s, 0.03 * s, M["wood_light"])
        pb.add_cbox(-0.11 * s, -0.15 * s, 0.04 * s, 0.06 * s, 0.06 * s, 0.03 * s, M["ribbon_red"])
        pb.add_cbox(-0.02 * s, -0.17 * s, 0.04 * s, 0.06 * s, 0.06 * s, 0.03 * s, M["soul_orange"])
        pb.add_cbox(0.05 * s, -0.11 * s, 0.04 * s, 0.06 * s, 0.06 * s, 0.03 * s, M["bulb_gold"])
        pb.add_cbox(-0.08 * s, -0.04 * s, 0.04 * s, 0.06 * s, 0.06 * s, 0.03 * s, M["soul_cyan"])
        pb.build_object(location=(0.0, -0.10 * s, -0.48 * s), parent=arm_l)

        br = PixelMeshBuilder("Held_Item", mats)
        br.add_rot_box(0.0, -0.14 * s, 0.0, 0.035 * s, 0.36 * s, 0.035 * s, (16, 0, 0), M["wood_warm"])
        br.add_rot_box(0.0, -0.32 * s, 0.05 * s, 0.045 * s, 0.08 * s, 0.045 * s, (16, 0, 0), M["silver"])
        br.add_rot_box(0.0, -0.39 * s, 0.07 * s, 0.055 * s, 0.09 * s, 0.055 * s, (16, 0, 0), M["soul_orange"])
        br.build_object(location=(0.0, -0.04 * s, -0.46 * s), parent=arm_r)

    out = os.path.join(MODELS_DIR, "npcs", "npc_cau_hoa_si.glb")
    _build_humanoid_rig(
        "NPC_Cau_Hoa_Si", out, total_h=1.82,
        skin_hex="#f4cfb0", eye_hex="#231c24", blush_hex="#e68f84", brow_hex="#7a3e1c", smile="grin",
        make_mats_fn=make_mats,
        torso_fn=torso, hair_fn=hair, hat_fn=hat,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["jacket"], M["turtle"], M["skin"], side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["jacket"], M["turtle"], M["skin"], side=1),
        held_fn=held,
        legs_fn=lambda b, M, s, hz, side: _std_leg(b, s, hz, M["pants"], M["bag"], M["wood_warm"]),
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_cau_hoa_si.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


# ==================== 3. NPC: BÁC THỢ ĐỒNG HỒ (PATIENCE · CLOCKMAKER) ====================
def build_npc_tho_dong_ho():
    def make_mats(_M):
        return {
            "coat": make_pixel_material("clk_coat", "#263b59", "solid", 0.04, roughness=0.84),
            "vest": make_pixel_material("clk_vest", "#566173", "fabric_knit", 0.04, "#3e4756", roughness=0.86),
            "hair": make_pixel_material("clk_hair", "#9aa3b2", "solid", 0.05, roughness=0.84),
            "hat": make_pixel_material("clk_hat", "#1d2c44", "solid", 0.04, roughness=0.85),
            "pants": make_pixel_material("clk_pants", "#202736", "solid", 0.04, roughness=0.86),
            "boot": make_pixel_material("clk_boot", "#241d22", "solid", 0.04, roughness=0.74),
        }

    def torso(b, M, s, th):
        b.add_box(-0.22 * s, -0.14 * s, 0.0, 0.22 * s, 0.14 * s, th, M["vest"])
        b.add_box(-0.26 * s, -0.165 * s, -0.18 * s, -0.09 * s, 0.17 * s, th, M["coat"])
        b.add_box(0.09 * s, -0.165 * s, -0.18 * s, 0.26 * s, 0.17 * s, th, M["coat"])
        b.add_box(-0.26 * s, 0.02 * s, -0.22 * s, 0.26 * s, 0.175 * s, th, M["coat"])
        b.add_rot_box(-0.11 * s, -0.178 * s, th - 0.12 * s, 0.09 * s, 0.03 * s, 0.24 * s, (0, 0, 12), M["coat"])
        b.add_rot_box(0.11 * s, -0.178 * s, th - 0.12 * s, 0.09 * s, 0.03 * s, 0.24 * s, (0, 0, -12), M["coat"])
        b.add_box(-0.045 * s, -0.16 * s, th - 0.24 * s, 0.045 * s, -0.13 * s, th - 0.02 * s, M["soul_cyan"])
        for side in (-1, 1):
            for bz in (0.12, 0.26):
                b.add_cbox(side * 0.14 * s, -0.18 * s, bz * s, 0.04 * s, 0.025 * s, 0.04 * s, M["brass"])
        b.add_rot_box(0.03 * s, -0.16 * s, 0.16 * s, 0.20 * s, 0.025 * s, 0.025 * s, (0, 14, 0), M["brass"])

    def head_extra(b, M, s, hs):
        # Neat mustache seated ABOVE mouth zone (mz = hs*0.21) so all 3 mouth shapes show cleanly!
        mz = 0.04 * s + hs * 0.34
        b.add_box(-0.11 * s, -hs * 0.535, mz - 0.020 * s, 0.11 * s, -hs * 0.47, mz + 0.022 * s, M["hair"])
        ez = 0.04 * s + hs * 0.54
        ex = hs * 0.23
        ey = -hs * 0.555  # Cleanly OUTSIDE 3D Eyes_Open!
        b.add_cbox(ex, ey, ez + 0.054 * s, 0.12 * s, 0.022 * s, 0.018 * s, M["brass"])
        b.add_cbox(ex, ey, ez - 0.054 * s, 0.12 * s, 0.022 * s, 0.018 * s, M["brass"])
        b.add_cbox(ex - 0.056 * s, ey, ez, 0.018 * s, 0.022 * s, 0.12 * s, M["brass"])
        b.add_cbox(ex + 0.056 * s, ey, ez, 0.018 * s, 0.022 * s, 0.12 * s, M["brass"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.53, -hs * 0.10, 0.04 * s + hs * 0.28, hs * 0.53, hs * 0.54, 0.04 * s + hs * 0.82, M["hair"])

    def hat(b, M, s, hs):
        hz = 0.04 * s + hs * 0.82
        b.add_box(-hs * 0.72, -hs * 0.76, hz, hs * 0.72, hs * 0.76, hz + 0.055 * s, M["hat"])
        b.add_box(-hs * 0.48, -hs * 0.50, hz + 0.05 * s, hs * 0.48, hs * 0.50, hz + 0.11 * s, M["soul_cyan"])
        b.add_box(-hs * 0.46, -hs * 0.48, hz + 0.10 * s, hs * 0.46, hs * 0.48, hz + 0.26 * s, M["hat"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        wb = PixelMeshBuilder("Held_Item", mats)
        wb.add_cbox(0.0, -0.14 * s, 0.02 * s, 0.18 * s, 0.06 * s, 0.18 * s, M["brass"])
        wb.add_cbox(0.0, -0.155 * s, 0.02 * s, 0.14 * s, 0.05 * s, 0.14 * s, M["wood_dark"], front_mat=M["clock_face"], front_full_uv=True)
        wb.add_cbox(0.0, -0.14 * s, 0.13 * s, 0.06 * s, 0.04 * s, 0.06 * s, M["brass"])
        wb.build_object(location=(0.0, -0.06 * s, -0.46 * s), parent=arm_r)

    out = os.path.join(MODELS_DIR, "npcs", "npc_tho_dong_ho.glb")
    _build_humanoid_rig(
        "NPC_Tho_Dong_Ho", out, total_h=1.84,
        skin_hex="#efd0b4", eye_hex="#232836", blush_hex="#d99a98", brow_hex="#8a92a0", smile="calm",
        make_mats_fn=make_mats,
        torso_fn=torso, head_fn=head_extra, hair_fn=hair, hat_fn=hat,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["coat"], M["soul_cyan"], M["coal"], side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["coat"], M["soul_cyan"], M["coal"], side=1),
        held_fn=held,
        legs_fn=lambda b, M, s, hz, side: _std_leg(b, s, hz, M["pants"], M["boot"], M["coat"]),
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_tho_dong_ho.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


# ==================== 4. NPC: ÔNG LÃO THƯ VIỆN (PERSEVERANCE · LIBRARIAN) ====================
def build_npc_ong_lao_thu_vien():
    def make_mats(_M):
        return {
            "robe": make_pixel_material("lib_robe", "#4c3266", "fabric_knit", 0.04, "#34204a", roughness=0.88),
            "cape": make_pixel_material("lib_cape", "#634385", "solid", 0.04, roughness=0.86),
            "trim": make_pixel_material("lib_trim", "#ebe0ce", "snow", 0.03, roughness=0.90),
            "beard": make_pixel_material("lib_beard", "#e6e9f0", "solid", 0.04, roughness=0.86),
            "scarf": make_pixel_material("lib_scarf", "#8a4a6e", "plaid", 0.04, "#d9b46c", roughness=0.86),
            "boot": make_pixel_material("lib_boot", "#3b2824", "solid", 0.04, roughness=0.82),
        }

    def torso(b, M, s, th):
        b.add_box(-0.25 * s, -0.16 * s, -0.14 * s, 0.25 * s, 0.16 * s, th, M["robe"])
        b.add_box(-0.29 * s, -0.18 * s, th - 0.22 * s, 0.29 * s, 0.21 * s, th + 0.02 * s, M["cape"])
        b.add_box(-0.30 * s, -0.19 * s, th - 0.26 * s, 0.30 * s, 0.22 * s, th - 0.19 * s, M["trim"])
        b.add_box(-0.265 * s, -0.175 * s, 0.10 * s, 0.265 * s, 0.175 * s, 0.18 * s, M["boot"])
        b.add_cbox(0.0, -0.185 * s, 0.14 * s, 0.09 * s, 0.03 * s, 0.09 * s, M["brass"])

    def scarf(b, M, s, th):
        b.add_box(-0.22 * s, -0.19 * s, th - 0.07 * s, 0.22 * s, 0.19 * s, th + 0.04 * s, M["scarf"])

    def head_extra(b, M, s, hs):
        # Sculpted scholarly white beard framing chin & cheeks while keeping mouth window (hs*0.13..0.31) OPEN!
        b.add_box(-0.16 * s, -hs * 0.535, -0.09 * s, 0.16 * s, -hs * 0.42, 0.04 * s + hs * 0.11, M["beard"])
        b.add_box(-0.11 * s, -hs * 0.545, -0.18 * s, 0.11 * s, -hs * 0.44, -0.06 * s, M["beard"])
        # Side beard whiskers flanking mouth cleanly
        for side in (-1, 1):
            b.add_box(side * 0.115 * s, -hs * 0.525, 0.04 * s + hs * 0.08, side * 0.175 * s, -hs * 0.43, 0.04 * s + hs * 0.34, M["beard"])
        # Neat white mustache right above mouth
        b.add_box(-0.11 * s, -hs * 0.535, 0.04 * s + hs * 0.31, 0.11 * s, -hs * 0.46, 0.04 * s + hs * 0.36, M["beard"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.55, -hs * 0.16, 0.04 * s + hs * 0.18, hs * 0.55, hs * 0.55, 0.04 * s + hs * 0.80, M["beard"])

    def hat(b, M, s, hs):
        hz = 0.04 * s + hs * 0.82
        b.add_box(-hs * 0.56, -hs * 0.56, hz, hs * 0.56, hs * 0.56, hz + 0.07 * s, M["trim"])
        b.add_box(-hs * 0.52, -hs * 0.52, hz + 0.06 * s, hs * 0.52, hs * 0.52, hz + 0.20 * s, M["robe"])
        b.add_cbox(0.0, 0.0, hz + 0.22 * s, 0.08 * s, 0.08 * s, 0.06 * s, M["brass"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        bk = PixelMeshBuilder("Held_Item_L", mats)
        bk.add_box(-0.07 * s, -0.26 * s, -0.10 * s, 0.07 * s, 0.04 * s, 0.16 * s, M["ribbon_red"])
        bk.add_box(-0.05 * s, -0.24 * s, -0.08 * s, 0.05 * s, 0.02 * s, 0.14 * s, M["paper"])
        bk.add_box(-0.075 * s, -0.02 * s, -0.10 * s, 0.075 * s, 0.05 * s, 0.16 * s, M["brass"])
        bk.build_object(location=(0.0, -0.08 * s, -0.44 * s), parent=arm_l)

        lt = PixelMeshBuilder("Held_Item", mats)
        lt.add_box(-0.08 * s, -0.08 * s, -0.28 * s, 0.08 * s, 0.08 * s, -0.23 * s, M["iron"])
        lt.add_box(-0.07 * s, -0.07 * s, -0.23 * s, 0.07 * s, 0.07 * s, -0.08 * s, M["bulb_gold"])
        lt.add_box(-0.10 * s, -0.10 * s, -0.08 * s, 0.10 * s, 0.10 * s, -0.02 * s, M["iron"])
        lt.add_box(-0.02 * s, -0.02 * s, -0.03 * s, 0.02 * s, 0.02 * s, 0.08 * s, M["brass"])
        lt.build_object(location=(0.0, -0.12 * s, -0.50 * s), parent=arm_r)

    def legs(b, M, s, hz, side):
        W = 0.21 * s
        b.add_box(-W * 0.56, -W * 0.56, -hz * 0.76, W * 0.56, W * 0.56, 0.05 * s, M["robe"])
        b.add_box(-W * 0.46, -W * 0.68, -hz, W * 0.46, W * 0.46, -hz * 0.72, M["boot"])

    out = os.path.join(MODELS_DIR, "npcs", "npc_ong_lao_thu_vien.glb")
    _build_humanoid_rig(
        "NPC_Ong_Lao_Thu_Vien", out, total_h=1.74,
        skin_hex="#f0cdb0", eye_hex="#231c24", blush_hex="#d89298", brow_hex="#d8dce6", smile="warm",
        make_mats_fn=make_mats,
        torso_fn=torso, head_fn=head_extra, hair_fn=hair, hat_fn=hat, scarf_fn=scarf,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["robe"], M["trim"], M["skin"], side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["robe"], M["trim"], M["skin"], side=1),
        held_fn=held, legs_fn=legs,
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_ong_lao_thu_vien.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


# ==================== 5. NPC: NGƯỜI TUYẾT QUẢNG TRƯỜNG (WAVING STICK ARMS) ====================
def build_npc_nguoi_tuyet():
    reset_scene()
    M = get_shared_materials()
    mat_face = make_face_skin_only_material("face_snowman", "#f2f7fc", "#c8ddf2", "#1c1c24", is_snowman=True)
    mat_scarf = make_pixel_material("snow_scarf", "#cf323e", "stripes", 0.03, "#f4f6fa", roughness=0.86)
    mat_eye_hi = make_pixel_material("snow_eye_hi", "#ffffff", "solid", 0.01, roughness=0.25, emission_hex="#ffffff", emission_strength=0.35)
    M["face_snow"] = mat_face
    M["eye_hi"] = mat_eye_hi
    mats = list(M.values())

    root = _new_empty("Root", (0, 0, 0))

    # Base lower snowball + middle torso snowball under Torso pivot
    torso_piv = _new_empty("Torso", (0, 0, 0.0), parent=root)
    tb = PixelMeshBuilder("Torso_Mesh", mats)
    # Bottom big chunky pixel snowball (stepped beveled cube look!)
    tb.add_box(-0.42, -0.42, 0.0, 0.42, 0.42, 0.62, M["snow_bright"])
    tb.add_box(-0.46, -0.34, 0.08, 0.46, 0.34, 0.54, M["snow"])
    tb.add_box(-0.34, -0.46, 0.08, 0.34, 0.46, 0.54, M["snow"])
    # Middle snowball overlapping bottom cleanly
    tb.add_box(-0.32, -0.32, 0.56, 0.32, 0.32, 1.08, M["snow_bright"])
    tb.add_box(-0.36, -0.25, 0.62, 0.36, 0.25, 1.02, M["snow"])
    tb.add_box(-0.25, -0.36, 0.62, 0.25, 0.36, 1.02, M["snow"])
    # 3 protruding 3D coal buttons on chest (-Y front)
    for bz in (0.68, 0.82, 0.96):
        tb.add_cbox(0.0, -0.37, bz, 0.08, 0.05, 0.08, M["coal"])
    tb.build_object(parent=torso_piv)

    # Festive Striped Red-White Scarf cleanly wrapping OUTSIDE the middle snowball (ZERO clipping!)
    sb = PixelMeshBuilder("Scarf", mats)
    sb.add_box(-0.37, -0.37, 1.03, 0.37, 0.37, 1.15, mat_scarf)
    sb.add_rot_box(0.18, -0.395, 0.88, 0.13, 0.06, 0.34, (0, 0, -8), mat_scarf)
    sb.add_rot_box(0.27, -0.385, 0.92, 0.11, 0.05, 0.24, (0, 16, -18), mat_scarf)
    sb.build_object(parent=torso_piv)

    # Articulated Head pivoted at neck (z = 1.08)
    head_piv = _new_empty("Head", (0, 0, 1.08), parent=torso_piv)
    hb = PixelMeshBuilder("Head_Mesh", mats)
    hb.add_box(-0.24, -0.24, 0.0, 0.24, 0.24, 0.44, M["snow_bright"], front_mat=mat_face, front_full_uv=True)
    # 3D Protruding Blocky Orange Carrot Nose cleanly between eyes (z=0.31) and coal mouth (z=0.11)!
    hb.add_box(-0.042, -0.38, 0.20, 0.042, -0.22, 0.275, M["carrot"])
    hb.add_box(-0.028, -0.46, 0.215, 0.028, -0.36, 0.26, M["carrot"])
    hb.build_object(parent=head_piv)

    # ---- 5 INDEPENDENT 3D COAL EXPRESSION MESHES ON SNOWMAN `Head` ----
    # 1. Eyes_Open (3D coal eyes with glint!)
    eo = PixelMeshBuilder("Eyes_Open", mats)
    for side in (-1, 1):
        eo.add_cbox(side * 0.105, -0.254, 0.325, 0.072, 0.042, 0.072, M["coal"])
        eo.add_cbox(side * 0.105 - 0.015, -0.274, 0.342, 0.022, 0.014, 0.022, mat_eye_hi)
    eo.build_object(parent=head_piv)

    # 2. Eyes_Closed (happy squint coal arcs!)
    ec = PixelMeshBuilder("Eyes_Closed", mats)
    for side in (-1, 1):
        ec.add_cbox(side * 0.105, -0.252, 0.325, 0.086, 0.036, 0.026, M["coal"])
    ec.build_object(parent=head_piv)

    # 3. Mouth_Closed (classic 5-pebble coal smile!)
    mc = PixelMeshBuilder("Mouth_Closed", mats)
    for px, pz in ((-0.105, 0.135), (-0.054, 0.102), (0.0, 0.094), (0.054, 0.102), (0.105, 0.135)):
        mc.add_cbox(px, -0.254, pz, 0.042, 0.036, 0.042, M["coal"])
    mc.build_object(parent=head_piv)

    # 4. Mouth_Open_Small (cheerful coal O-mouth!)
    ms = PixelMeshBuilder("Mouth_Open_Small", mats)
    for px, pz in ((-0.045, 0.115), (0.045, 0.115), (0.0, 0.150), (0.0, 0.082)):
        ms.add_cbox(px, -0.254, pz, 0.040, 0.038, 0.038, M["coal"])
    ms.build_object(parent=head_piv)

    # 5. Mouth_Open_Wide (big joyful coal laughing mouth!)
    mw_b = PixelMeshBuilder("Mouth_Open_Wide", mats)
    mw_b.add_cbox(0.0, -0.255, 0.110, 0.135, 0.038, 0.092, M["coal"])
    mw_b.add_cbox(0.0, -0.262, 0.145, 0.095, 0.028, 0.022, M["snow_bright"])
    mw_b.build_object(parent=head_piv)

    # Classic Black Top Hat with Red Ribbon & Holly Leaves!
    hat_b = PixelMeshBuilder("Hat", mats)
    hat_b.add_box(-0.34, -0.34, 0.42, 0.34, 0.34, 0.48, M["coal"])
    hat_b.add_box(-0.22, -0.22, 0.47, 0.22, 0.22, 0.55, M["ribbon_red"])
    hat_b.add_box(-0.21, -0.21, 0.54, 0.21, 0.21, 0.78, M["coal"])
    hat_b.add_box(-0.20, -0.20, 0.77, 0.20, 0.20, 0.83, M["snow_bright"])  # snow dusting on crown
    # Holly leaves + red berry on hat band
    hat_b.add_cbox(-0.18, -0.24, 0.53, 0.10, 0.04, 0.06, M["pine_bright"])
    hat_b.add_cbox(-0.14, -0.25, 0.53, 0.05, 0.05, 0.05, M["berry_red"])
    hat_b.build_object(parent=head_piv)

    # Articulated Branch Stick Arms (`Arm_L`, `Arm_R`) pivoted at torso sides for cheerful waving!
    for side, aname in ((-1, "Arm_L"), (1, "Arm_R")):
        apiv = _new_empty(aname, (side * 0.32, 0.0, 0.92), parent=torso_piv)
        ab = PixelMeshBuilder(f"{aname}_Mesh", mats)
        ab.add_rot_box(side * 0.24, 0.0, 0.04, 0.52, 0.06, 0.06, (0, -side * 16, 0), M["wood_dark"])
        # Cute forked twig fingers!
        ab.add_rot_box(side * 0.46, 0.0, 0.16, 0.18, 0.045, 0.045, (0, -side * 48, 0), M["wood_dark"])
        ab.add_rot_box(side * 0.46, 0.0, 0.06, 0.16, 0.045, 0.045, (0, side * 18, 0), M["wood_dark"])
        ab.build_object(parent=apiv)

    out = os.path.join(MODELS_DIR, "npcs", "npc_nguoi_tuyet.glb")
    normalize_and_export_glb([root], out, center_xy=True, ground_z=True)
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_nguoi_tuyet.png"), closeup_focus_z_ratio=0.70, closeup_zoom=0.52)


# ==================== 6. NPC: NGƯỜI GỬI THƯ (PHASE 5 QUIET GARDEN) ====================
def build_npc_nguoi_gui_thu():
    def make_mats(_M):
        return {
            "sweater": make_pixel_material("send_sweater", "#c9aa8b", "fabric_knit", 0.04, "#a68566", roughness=0.88),
            "collar": make_pixel_material("send_collar", "#f2e5d3", "fabric_knit", 0.03, "#d4bfa6", roughness=0.88),
            "scarf": make_pixel_material("send_scarf", "#b82a38", "fabric_knit", 0.04, "#851b26", roughness=0.84),
            "hair": make_pixel_material("send_hair", "#5a3926", "solid", 0.05, roughness=0.84),
            "pants": make_pixel_material("send_pants", "#403538", "solid", 0.04, roughness=0.86),
            "boot": make_pixel_material("send_boot", "#4f3428", "solid", 0.04, roughness=0.80),
        }

    def torso(b, M, s, th):
        b.add_box(-0.23 * s, -0.145 * s, -0.02 * s, 0.23 * s, 0.145 * s, th, M["sweater"])
        b.add_box(-0.238 * s, -0.152 * s, th * 0.56, 0.238 * s, 0.152 * s, th * 0.72, M["collar"])
        b.add_box(-0.238 * s, -0.152 * s, -0.02 * s, 0.238 * s, 0.152 * s, 0.06 * s, M["collar"])

    def scarf(b, M, s, th):
        b.add_box(-0.25 * s, -0.195 * s, th - 0.09 * s, 0.25 * s, 0.195 * s, th + 0.05 * s, M["scarf"])
        b.add_box(-0.16 * s, -0.215 * s, th - 0.30 * s, -0.04 * s, -0.155 * s, th - 0.04 * s, M["scarf"])
        b.add_box(0.05 * s, -0.21 * s, th - 0.24 * s, 0.16 * s, -0.155 * s, th - 0.04 * s, M["scarf"])

    def hair(b, M, s, hs):
        b.add_box(-hs * 0.55, -hs * 0.52, 0.04 * s + hs * 0.72, hs * 0.55, hs * 0.56, 0.04 * s + hs + 0.07 * s, M["hair"])
        b.add_box(-hs * 0.44, -hs * 0.42, 0.04 * s + hs + 0.04 * s, hs * 0.44, hs * 0.46, 0.04 * s + hs + 0.11 * s, M["hair"])
        b.add_box(-hs * 0.55, hs * 0.12, 0.02 * s, hs * 0.55, hs * 0.57, 0.04 * s + hs * 0.86, M["hair"])
        for side in (-1, 1):
            b.add_box(side * hs * 0.45, -hs * 0.52, 0.04 * s + hs * 0.22, side * hs * 0.56, hs * 0.22, 0.04 * s + hs * 0.86, M["hair"])
        b.add_box(-hs * 0.46, -hs * 0.55, 0.04 * s + hs * 0.72, -hs * 0.12, -hs * 0.44, 0.04 * s + hs + 0.04 * s, M["hair"])
        b.add_box(-hs * 0.10, -hs * 0.56, 0.04 * s + hs * 0.78, hs * 0.18, -hs * 0.44, 0.04 * s + hs + 0.04 * s, M["hair"])
        b.add_box(hs * 0.20, -hs * 0.55, 0.04 * s + hs * 0.70, hs * 0.46, -hs * 0.44, 0.04 * s + hs + 0.04 * s, M["hair"])

    def held(arm_l, arm_r, torso_piv, M, mats, s):
        lb = PixelMeshBuilder("Held_Item", mats)
        lb.add_rot_box(0.0, -0.22 * s, 0.22 * s, 0.26 * s, 0.035 * s, 0.18 * s, (-16, 0, 0), M["paper"])
        lb.add_rot_box(0.0, -0.24 * s, 0.22 * s, 0.065 * s, 0.025 * s, 0.065 * s, (-16, 0, 0), M["wax_red"])
        lb.build_object(parent=torso_piv)

    out = os.path.join(MODELS_DIR, "npcs", "npc_nguoi_gui_thu.glb")
    _build_humanoid_rig(
        "NPC_Nguoi_Gui_Thu", out, total_h=1.78,
        skin_hex="#f7d7bc", eye_hex="#2c2020", blush_hex="#ea9296", brow_hex="#5a3926", smile="warm",
        make_mats_fn=make_mats,
        torso_fn=torso, hair_fn=hair, scarf_fn=scarf,
        arm_l_fn=lambda b, M, s: _std_arm(b, s, M["sweater"], M["collar"], M["skin"], side=-1),
        arm_r_fn=lambda b, M, s: _std_arm(b, s, M["sweater"], M["collar"], M["skin"], side=1),
        held_fn=held,
        legs_fn=lambda b, M, s, hz, side: _std_leg(b, s, hz, M["pants"], M["boot"], M["collar"]),
    )
    render_glb_3view_preview(out, os.path.join(PREVIEWS_DIR, "npc_nguoi_gui_thu.png"), closeup_focus_z_ratio=0.72, closeup_zoom=0.52)


def build_all_npcs():
    print("\n=== BUILDING 7 UNIQUE ARTICULATED BLOCKY-PIXEL CHARACTERS (WITH 3D EYES & MOUTHS) ===")
    build_player_traveler()
    build_npc_ba_cu_may()
    build_npc_cau_hoa_si()
    build_npc_tho_dong_ho()
    build_npc_ong_lao_thu_vien()
    build_npc_nguoi_tuyet()
    build_npc_nguoi_gui_thu()

    # Render close-up 4-expression verification sheets for ALL 7 characters!
    npcs_dir = os.path.join(MODELS_DIR, "npcs")
    render_npc_expression_sheet(
        [
            os.path.join(npcs_dir, "player_traveler.glb"),
            os.path.join(npcs_dir, "npc_ba_cu_may.glb"),
            os.path.join(npcs_dir, "npc_cau_hoa_si.glb"),
            os.path.join(npcs_dir, "npc_tho_dong_ho.glb"),
        ],
        os.path.join(PREVIEWS_DIR, "npc_expressions_sheet_a.png"),
    )
    render_npc_expression_sheet(
        [
            os.path.join(npcs_dir, "npc_ong_lao_thu_vien.glb"),
            os.path.join(npcs_dir, "npc_nguoi_tuyet.glb"),
            os.path.join(npcs_dir, "npc_nguoi_gui_thu.glb"),
        ],
        os.path.join(PREVIEWS_DIR, "npc_expressions_sheet_b.png"),
    )


if __name__ == "__main__":
    build_all_npcs()
