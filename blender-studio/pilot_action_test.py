"""6-second (180 frames @ 30fps) Blender 5.1 EEVEE action pilot testing true 3D Armature arms."""
import math
import os
import sys
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from rig_rick import build_rick_rig
from shaders_toon import add_inverted_hull_outline, make_pbr_material, make_toon_material

OUT_DIR = r"D:\Notebook\ProjectYoutube\monatize-youtube-channel\projects\blender-rick-pilot"
os.makedirs(OUT_DIR, exist_ok=True)
OUT_MP4 = os.path.join(OUT_DIR, "pilot_blender_v1.mp4")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bone_rot(arm, bone_name, rx=0.0, ry=0.0, rz=0.0, frame=1):
    pb = arm.pose.bones[bone_name]
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = (rx, ry, rz)
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def build_and_render():
    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 720
    scene.render.resolution_y = 1280
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 180
    frames_dir = os.path.join(OUT_DIR, "frames")
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = os.path.join(frames_dir, "f_")

    # World Sky (warm stylized canyon dusk)
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.14, 0.24, 0.56, 1.0)
    bg.inputs["Strength"].default_value = 1.0

    # Three-point Lighting
    bpy.ops.object.light_add(type="SUN", location=(5, -6, 10))
    sun = bpy.context.active_object
    sun.data.energy = 3.2
    sun.data.color = (1.0, 0.94, 0.84)
    sun.rotation_euler = (math.radians(48), 0, math.radians(32))

    bpy.ops.object.light_add(type="AREA", location=(-4, 4, 4))
    rim = bpy.context.active_object
    rim.data.energy = 120.0
    rim.data.color = (0.72, 0.52, 1.0)
    rim.rotation_euler = (math.radians(-55), 0, math.radians(135))

    # Stylized Ground Floor
    mat_ground = make_toon_material("Mat_SandGround", (0.82, 0.48, 0.22, 1.0), 0.72)
    bpy.ops.mesh.primitive_plane_add(size=24, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.data.materials.append(mat_ground)

    # Stylized Canyon Mesa Blocks in background
    mat_cliff = make_toon_material("Mat_Cliff", (0.72, 0.26, 0.14, 1.0), 0.65)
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

    # Bronze Pedestal
    mat_bronze = make_pbr_material("Mat_Bronze", (0.62, 0.41, 0.16, 1.0), metallic=0.65, roughness=0.35)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -1.55, 0.48))
    ped = bpy.context.active_object
    ped.scale = (0.85, 0.85, 0.96)
    bpy.ops.object.transform_apply(scale=True)
    ped.data.materials.append(mat_bronze)
    add_inverted_hull_outline(ped, 0.024)

    # Glowing Emerald Relic Orb
    mat_orb = make_pbr_material(
        "Mat_Orb", (0.18, 0.9, 0.62, 1.0), metallic=0.1, roughness=0.18,
        emission_color=(0.12, 0.95, 0.6, 1.0), emission_strength=3.0,
    )
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.22, location=(0, -1.55, 1.24))
    orb = bpy.context.active_object
    orb.name = "RelicOrb"
    bpy.ops.object.shade_smooth()
    orb.data.materials.append(mat_orb)
    add_inverted_hull_outline(orb, 0.016)

    # Build TRUE 3D Armature Rick Character
    arm = build_rick_rig("RickHero", location=(0, 0.25, 0))

    # Animate root walk-in (f1 -> f45)
    arm.location = (0, 0.45, 0)
    arm.keyframe_insert(data_path="location", frame=1)
    arm.location = (0, -0.78, 0)
    arm.keyframe_insert(data_path="location", frame=45)
    arm.keyframe_insert(data_path="location", frame=180)

    # Walk cycle legs & swinging arms (f1 -> f45)
    for f in range(1, 46, 5):
        ph = (f - 1) * 0.26
        s = math.sin(ph)
        set_bone_rot(arm, "Thigh.L", rx=s * 0.55, frame=f)
        set_bone_rot(arm, "Shin.L", rx=max(0, -s) * -0.5, frame=f)
        set_bone_rot(arm, "Thigh.R", rx=-s * 0.55, frame=f)
        set_bone_rot(arm, "Shin.R", rx=max(0, s) * -0.5, frame=f)
        # Arms swing naturally forward/down while walking
        set_bone_rot(arm, "UpperArm.L", rx=-0.95 + s * 0.42, frame=f)
        set_bone_rot(arm, "ForeArm.L", rx=0.25, frame=f)
        set_bone_rot(arm, "UpperArm.R", rx=-0.95 - s * 0.42, frame=f)
        set_bone_rot(arm, "ForeArm.R", rx=0.25, frame=f)

    # f50: Stand planted, anticipation crouch
    for b in ["Thigh.L", "Thigh.R", "Shin.L", "Shin.R"]:
        set_bone_rot(arm, b, rx=0, frame=52)
    set_bone_rot(arm, "Spine", rx=-0.12, frame=52)
    set_bone_rot(arm, "UpperArm.L", rx=-1.1, frame=52)
    set_bone_rot(arm, "ForeArm.L", rx=0.5, frame=52)
    set_bone_rot(arm, "UpperArm.R", rx=-1.1, frame=52)
    set_bone_rot(arm, "ForeArm.R", rx=0.5, frame=52)

    # f72: BOTH 3D arms reach cleanly FORWARD toward the emerald orb!
    set_bone_rot(arm, "Spine", rx=0.24, frame=72)
    set_bone_rot(arm, "UpperArm.L", rx=-0.18, rz=-0.14, frame=72)
    set_bone_rot(arm, "ForeArm.L", rx=0.05, frame=72)
    set_bone_rot(arm, "UpperArm.R", rx=-0.18, rz=0.14, frame=72)
    set_bone_rot(arm, "ForeArm.R", rx=0.05, frame=72)

    # f110: Lift orb HIGH overhead in triumph!
    set_bone_rot(arm, "Spine", rx=-0.1, frame=110)
    set_bone_rot(arm, "UpperArm.L", rx=1.25, rz=-0.12, frame=110)
    set_bone_rot(arm, "ForeArm.L", rx=0.15, frame=110)
    set_bone_rot(arm, "UpperArm.R", rx=1.25, rz=0.12, frame=110)
    set_bone_rot(arm, "ForeArm.R", rx=0.15, frame=110)

    # f145: Wind-up back -> f162: Big forward swing/toss follow-through!
    set_bone_rot(arm, "Spine", rx=-0.18, frame=145)
    set_bone_rot(arm, "UpperArm.L", rx=1.45, frame=145)
    set_bone_rot(arm, "UpperArm.R", rx=1.45, frame=145)
    set_bone_rot(arm, "Spine", rx=0.28, frame=162)
    set_bone_rot(arm, "UpperArm.L", rx=-0.05, frame=162)
    set_bone_rot(arm, "UpperArm.R", rx=-0.05, frame=162)

    # Animate Orb following hands cleanly in 3D space
    orb.location = (0, -1.55, 1.24)
    orb.keyframe_insert(data_path="location", frame=1)
    orb.keyframe_insert(data_path="location", frame=72)
    orb.location = (0, -1.05, 2.25)
    orb.keyframe_insert(data_path="location", frame=110)
    orb.location = (0, -0.92, 2.38)
    orb.keyframe_insert(data_path="location", frame=145)
    orb.location = (0, -3.8, 1.65)
    orb.keyframe_insert(data_path="location", frame=180)

    # Camera with 3 clean shots (Wide -> Side Action -> Heroic Low-Angle)
    bpy.ops.object.camera_add(location=(2.8, -5.2, 2.2), rotation=(math.radians(82), 0, math.radians(26)))
    cam = bpy.context.active_object
    cam.data.lens = 34
    scene.camera = cam

    def key_cam(f, loc, rot_deg):
        cam.location = loc
        cam.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        cam.keyframe_insert(data_path="location", frame=f)
        cam.keyframe_insert(data_path="rotation_euler", frame=f)

    # Shot 1: Wide establishing
    key_cam(1, (2.8, -5.2, 2.2), (82, 0, 26))
    key_cam(48, (2.2, -4.4, 2.0), (83, 0, 24))
    # Shot 2: Side-angle close-up clearly proving 3D arm reach & grip!
    key_cam(49, (3.2, -1.1, 1.6), (86, 0, 90))
    key_cam(122, (3.4, -1.1, 1.7), (85, 0, 90))
    # Shot 3: Low-angle heroic toss
    key_cam(123, (2.4, -4.6, 1.4), (92, 0, 28))
    key_cam(180, (2.6, -5.2, 1.5), (90, 0, 28))

    bpy.ops.render.render(animation=True)
    print(f"RENDERED_OK={OUT_MP4}")


if __name__ == "__main__":
    build_and_render()
