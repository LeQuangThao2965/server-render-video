"""Production-verified 2-Bone IK Blender 5.1 EEVEE pilot (cloud-first, zero local full renders)."""
import argparse
import math
import os
import sys
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from camera_lib import create_tracked_camera, key_shot
from collision_audit import audit_scene_every_frame
from rig_rick import (
    animate_walk_cycle_ik,
    build_rick_rig,
    drive_two_hand_grip,
    key_expression,
    key_ik_world_pos,
)
from shaders_toon import (
    add_inverted_hull_outline,
    make_pbr_material,
    make_textured_toon_material,
    setup_stylized_world,
)

DEFAULT_OUT_DIR = os.path.join(REPO_ROOT, "projects", "blender-rick-pilot")


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Rick 2-Bone IK Blender 5.1 pilot")
    parser.add_argument("--audit-only", action="store_true", help="Run every-frame BVHTree audit only (0 renders)")
    parser.add_argument("--frames-only", type=str, default=None, help="Comma-separated QA still frames (e.g. 18,36,66,112,152,168)")
    parser.add_argument("--cloud-render", action="store_true", help="Full 1080x1920 @ 30fps cloud/server-side animation render")
    parser.add_argument("--out-dir", type=str, default=DEFAULT_OUT_DIR, help="Output directory")
    return parser.parse_args(argv)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build_and_verify(mode: str = "audit", frames_list=None, out_dir: str = DEFAULT_OUT_DIR):
    os.makedirs(out_dir, exist_ok=True)
    frames_dir = os.path.join(out_dir, "frames_v21" if mode == "cloud" else "qa_stills")
    os.makedirs(frames_dir, exist_ok=True)
    audit_json = os.path.join(out_dir, "qa_audit.json")

    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    if mode == "cloud":
        scene.render.resolution_x = 1080
        scene.render.resolution_y = 1920
    else:
        scene.render.resolution_x = 540
        scene.render.resolution_y = 960
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 180
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = os.path.join(frames_dir, "f_")

    # Stylized gradient sky
    setup_stylized_world(scene)

    # Three-point Lighting
    bpy.ops.object.light_add(type="SUN", location=(5, -6, 10))
    sun = bpy.context.active_object
    sun.data.energy = 3.2
    sun.data.color = (1.0, 0.94, 0.84)
    sun.rotation_euler = (math.radians(48), 0, math.radians(32))

    bpy.ops.object.light_add(type="AREA", location=(-4, 4, 4))
    rim = bpy.context.active_object
    rim.data.energy = 140.0
    rim.data.color = (0.72, 0.56, 1.0)
    rim.rotation_euler = (math.radians(-55), 0, math.radians(135))

    # Textured Sandstone Ground (UV brick scale 10.0 on 24m plane)
    mat_ground = make_textured_toon_material(
        "Mat_SandBrick", (0.86, 0.54, 0.28, 1.0), (0.74, 0.42, 0.20, 1.0), scale=10.0, noise_type="BRICK"
    )
    bpy.ops.mesh.primitive_plane_add(size=24, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(mat_ground)

    # Textured Canyon Mesas
    mat_cliff = make_textured_toon_material(
        "Mat_CliffNoise", (0.74, 0.28, 0.14, 1.0), (0.56, 0.19, 0.09, 1.0), scale=1.8, noise_type="NOISE"
    )
    for loc, scale in [
        ((-3.8, 5.5, 2.2), (2.4, 2.2, 4.4)),
        ((4.2, 6.2, 2.8), (2.8, 2.4, 5.6)),
        ((0.0, 8.5, 1.8), (12.0, 2.0, 3.6)),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        c = bpy.context.active_object
        c.scale = scale
        bpy.ops.object.transform_apply(scale=True)
        c.data.materials.append(mat_cliff)
        add_inverted_hull_outline(c, 0.03)

    # Solid Pedestal (UV brick scale 3.0 for crisp horizontal courses on all sides)
    mat_ped = make_textured_toon_material(
        "Mat_PedestalStone", (0.36, 0.42, 0.50, 1.0), (0.24, 0.29, 0.36, 1.0), scale=3.0, noise_type="BRICK"
    )
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -1.62, 0.48))
    ped = bpy.context.active_object
    ped.name = "Pedestal"
    ped.scale = (0.78, 0.72, 0.96)
    bpy.ops.object.transform_apply(scale=True)
    ped.data.materials.append(mat_ped)
    add_inverted_hull_outline(ped, 0.022)

    # Glowing Emerald Orb (radius = 0.22)
    orb_r = 0.22
    mat_orb = make_pbr_material(
        "Mat_Orb", (0.18, 0.9, 0.62, 1.0), metallic=0.1, roughness=0.18,
        emission_color=(0.12, 0.95, 0.6, 1.0), emission_strength=3.0,
    )
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=orb_r, location=(0, -1.62, 1.20))
    orb = bpy.context.active_object
    orb.name = "RelicOrb"
    bpy.ops.object.shade_smooth()
    orb.data.materials.append(mat_orb)
    add_inverted_hull_outline(orb, 0.015)

    # Build True 2-Bone IK Rick Rig with animated stepping walk cycle (f1..48)
    arm, parts = build_rick_rig("RickIK", location=(0, 0.35, 0))
    animate_walk_cycle_ik(arm, 1, 48, (0, 0.35, 0), (0, -0.96, 0), step_frames=12, stride_height=0.14)
    arm.location = (0, -0.96, 0)
    arm.keyframe_insert(data_path="location", frame=180)

    # Expressions driven strictly via Face PoseBones (Brow.L, Brow.R, Mouth)
    key_expression(arm, "neutral", 1)
    key_expression(arm, "focused", 52)
    key_expression(arm, "effort", 105)
    key_expression(arm, "triumph", 156)

    # Rest orb on pedestal until grab at f66
    orb.location = (0, -1.48, 1.20)
    orb.keyframe_insert(data_path="location", frame=1)
    orb.keyframe_insert(data_path="location", frame=65)

    # Pre-grab reach transition (f48 -> f66)
    key_ik_world_pos(arm, "IK_Hand.L", (0.28, -1.25, 1.22), 56)
    key_ik_world_pos(arm, "IK_Hand.R", (-0.28, -1.25, 1.22), 56)

    # ZERO-SLIP TWO-HAND GRIP across f66 .. f152 (strictly inside 2-Bone IK sphere!)
    hold_path = [
        (66,  (0.0, -1.38, 1.24)),
        (76,  (0.0, -1.38, 1.34)),
        (88,  (0.0, -1.40, 1.46)),
        (100, (0.0, -1.40, 1.56)),
        (112, (0.0, -1.38, 1.66)),
        (124, (0.0, -1.36, 1.72)),
        (138, (0.0, -1.28, 1.68)),
        (146, (0.0, -1.38, 1.56)),
        (152, (0.0, -1.44, 1.48)),  # EXACT RELEASE FRAME!
    ]
    drive_two_hand_grip(arm, orb, orb_r, hold_path)

    # Post-release follow-through hands (f158..180)
    key_ik_world_pos(arm, "IK_Hand.L", (0.34, -1.48, 1.62), 160)
    key_ik_world_pos(arm, "IK_Hand.R", (-0.34, -1.48, 1.62), 160)
    key_ik_world_pos(arm, "IK_Hand.L", (0.36, -1.22, 1.18), 180)
    key_ik_world_pos(arm, "IK_Hand.R", (-0.36, -1.22, 1.18), 180)

    # Ballistic flight + ground bounce for orb after release (f153..180)
    x0, y0, z0 = 0.0, -1.44, 1.48
    vy, vz, g = -5.2, 2.2, 12.0
    for f in range(153, 181, 2):
        t = (f - 152) / 30.0
        pz = z0 + vz * t - 0.5 * g * t * t
        if pz < orb_r:
            pz = orb_r + abs(pz - orb_r) * 0.45
        orb.location = (x0, y0 + vy * t, pz)
        orb.keyframe_insert(data_path="location", frame=f)

    # Tracked Multi-Shot Camera
    cam, target = create_tracked_camera(scene, "MainCam", lens=34.0)
    key_shot(cam, target, 1,   (2.8, -5.2, 2.1), (0.0, -0.4, 1.25), 34, "BEZIER")
    key_shot(cam, target, 48,  (2.4, -4.5, 2.0), (0.0, -1.0, 1.35), 34, "CONSTANT")
    key_shot(cam, target, 49,  (3.2, -1.1, 1.65), (0.0, -1.25, 1.55), 38, "BEZIER")
    key_shot(cam, target, 124, (3.3, -1.2, 1.75), (0.0, -1.25, 1.65), 38, "CONSTANT")
    key_shot(cam, target, 125, (3.4, -4.8, 1.9), (0.0, -1.65, 1.55), 32, "BEZIER")
    key_shot(cam, target, 180, (3.6, -5.6, 2.0), (0.0, -2.1, 1.45), 32, "BEZIER")

    # MANDATORY EVERY-FRAME BVHTree COLLISION, FACE-ATTACHMENT & GRIP AUDIT!
    audit_scene_every_frame(
        scene=scene,
        arm=arm,
        parts=parts,
        prop_obj=orb,
        hold_range=(66, 152),
        prop_radius=orb_r,
        obstacles=[ped],
        max_grip_err=0.04,
        out_json=audit_json,
    )

    if mode == "cloud":
        bpy.ops.render.render(animation=True)
        print("RENDER_IK_V21_CLOUD_OK")
    elif mode == "frames" and frames_list:
        for f in frames_list:
            scene.frame_set(f)
            scene.render.filepath = os.path.join(frames_dir, f"f_{f:04d}.png")
            bpy.ops.render.render(write_still=True)
        print(f"RENDER_QA_STILLS_OK: {frames_list}")
    else:
        print("AUDIT_ONLY_OK (zero frames rendered locally)")


if __name__ == "__main__":
    args = _parse_args()
    if args.cloud_render:
        build_and_verify(mode="cloud", out_dir=args.out_dir)
    elif args.frames_only:
        flist = [int(x.strip()) for x in args.frames_only.split(",") if x.strip()]
        build_and_verify(mode="frames", frames_list=flist, out_dir=args.out_dir)
    else:
        build_and_verify(mode="audit", out_dir=args.out_dir)
