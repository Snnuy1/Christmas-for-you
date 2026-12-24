r"""
build_all.py — Master Headless Blender Asset Pipeline for Xmas 2026 (Phase 4 & Phase 5 3D).

Usage:
  "F:\Blend\blender" --background --python blender_scripts/build_all.py
  "F:\Blend\blender" --background --python blender_scripts/build_all.py -- --only npcs
  "F:\Blend\blender" --background --python blender_scripts/build_all.py -- --only buildings
"""

import os
import sys
import time

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import build_buildings
import build_interiors
import build_props
import build_npcs
import build_environment


def parse_only_arg():
    if "--" in sys.argv:
        extra = sys.argv[sys.argv.index("--") + 1:]
        if "--only" in extra:
            idx = extra.index("--only")
            if idx + 1 < len(extra):
                return set(extra[idx + 1].split(","))
    return {"buildings", "interiors", "props", "npcs", "environment"}


def main():
    t0 = time.time()
    targets = parse_only_arg()
    print(f"[BUILD_ALL] Starting Blender 3D Asset Pipeline | targets={sorted(targets)}")

    if "buildings" in targets:
        build_buildings.build_all_buildings()
    if "interiors" in targets:
        build_interiors.build_all_interiors()
    if "props" in targets:
        build_props.build_all_props()
    if "npcs" in targets:
        build_npcs.build_all_npcs()
    if "environment" in targets:
        build_environment.build_all_environment()

    dt = time.time() - t0
    print(f"\n[BUILD_ALL] Completed successfully in {dt:.1f}s!")


if __name__ == "__main__":
    main()
