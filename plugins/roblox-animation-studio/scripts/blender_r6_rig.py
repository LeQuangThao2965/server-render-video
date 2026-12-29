#!/usr/bin/env python3
"""
Headless Blender 5.1 R6 Rig & Pose-Sequence Preview Renderer.

Usage:
  blender --background --python blender_r6_rig.py -- \
    --preset path/to/preset.json \
    [--motion-track path/to/track.json] \
    --out-still path/to/preview.png \
    [--frame 15]
"""

import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Euler, Vector


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []

    parser = argparse.ArgumentParser(description="Render R6 pose-sequence still in Blender 5.1")
    parser.add_argument("--preset", required=True, help="Path to R6 pose-sequence JSON")
    parser.add_argument("--motion-track", required=False, default=None, help="Optional motion track JSON")
    parser.add_argument("--out-still", required=True, help="Output PNG path")
    parser.add_argument("--frame", type=int, default=15, help="Frame to render")
    return parser.parse_args(argv)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_principled_material(name, rgba, roughness=0.45, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def create_block_part(name, size, center, material, bevel_width=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (size[0], size[1], size[2])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    if material:
        obj.data.materials.append(material)

    if bevel_width > 0:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = bevel_width
        bev.segments = 2
        bev.limit_method = "NONE"

    return obj


def bind_to_armature(obj, arm_obj, bone_name):
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    obj.parent = arm_obj
    mod = obj.modifiers.new(name="Armature", type="ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True


def build_r6_character():
    # Classic Roblox Noob palette
    mat_skin = make_principled_material("R6_Skin", (0.98, 0.80, 0.18, 1.0), roughness=0.4)
    mat_torso = make_principled_material("R6_Torso", (0.12, 0.42, 0.85, 1.0), roughness=0.45)
    mat_legs = make_principled_material("R6_Legs", (0.25, 0.65, 0.25, 1.0), roughness=0.5)
    mat_face = make_principled_material("R6_Face", (0.05, 0.05, 0.06, 1.0), roughness=0.2)

    # Create Armature with TRUE anatomical/R6 joint pivots (NEVER part centers)
    arm_data = bpy.data.armatures.new("R6_Armature")
    arm_obj = bpy.data.objects.new("R6_Rig", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")

    eb = arm_data.edit_bones

    def add_bone(name, head, tail, parent=None):
        b = eb.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent:
            b.parent = parent
        return b

    root = add_bone("HumanoidRootPart", (0.0, 0.0, 2.0), (0.0, 0.0, 2.5))
    torso = add_bone("Torso", (0.0, 0.0, 2.0), (0.0, 0.0, 4.0), parent=root)
    add_bone("Head", (0.0, 0.0, 4.0), (0.0, 0.0, 5.2), parent=torso)
    # Shoulders pivot at top of arms (z = 3.85)
    add_bone("Left Arm", (-1.5, 0.0, 3.85), (-1.5, 0.0, 2.0), parent=torso)
    add_bone("Right Arm", (1.5, 0.0, 3.85), (1.5, 0.0, 2.0), parent=torso)
    # Hips pivot at top of legs (z = 2.0)
    add_bone("Left Leg", (-0.5, 0.0, 2.0), (-0.5, 0.0, 0.0), parent=root)
    add_bone("Right Leg", (0.5, 0.0, 2.0), (0.5, 0.0, 0.0), parent=root)

    bpy.ops.object.mode_set(mode="OBJECT")

    # Set XYZ Euler rotation mode on all pose bones
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"

    # Build R6 blocky meshes
    parts = [
        ("Torso_Mesh", (2.0, 1.0, 2.0), (0.0, 0.0, 3.0), mat_torso, "Torso"),
        ("Head_Mesh", (1.2, 1.2, 1.2), (0.0, 0.0, 4.6), mat_skin, "Head"),
        ("LeftArm_Mesh", (1.0, 1.0, 2.0), (-1.5, 0.0, 3.0), mat_skin, "Left Arm"),
        ("RightArm_Mesh", (1.0, 1.0, 2.0), (1.5, 0.0, 3.0), mat_skin, "Right Arm"),
        ("LeftLeg_Mesh", (1.0, 1.0, 2.0), (-0.5, 0.0, 1.0), mat_legs, "Left Leg"),
        ("RightLeg_Mesh", (1.0, 1.0, 2.0), (0.5, 0.0, 1.0), mat_legs, "Right Leg"),
    ]
    for mesh_name, size, center, mat, bone_name in parts:
        obj = create_block_part(mesh_name, size, center, mat, bevel_width=0.04)
        bind_to_armature(obj, arm_obj, bone_name)

    # Front face markers facing -Y (camera side)
    face_markers = [
        ("Eye_L", (0.14, 0.06, 0.22), (-0.22, -0.61, 4.72)),
        ("Eye_R", (0.14, 0.06, 0.22), (0.22, -0.61, 4.72)),
        ("Mouth", (0.42, 0.06, 0.10), (0.0, -0.61, 4.38)),
    ]
    for m_name, size, center in face_markers:
        m_obj = create_block_part(m_name, size, center, mat_face, bevel_width=0.01)
        bind_to_armature(m_obj, arm_obj, "Head")

    return arm_obj


def setup_environment_and_lighting():
    # Baseplate floor
    mat_floor = make_principled_material("Baseplate", (0.18, 0.20, 0.22, 1.0), roughness=0.75)
    bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0.0, 0.0, 0.0))
    floor = bpy.context.active_object
    floor.name = "Baseplate_Floor"
    floor.data.materials.append(mat_floor)

    # World background
    world = bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.06, 0.08, 0.12, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    # 3-point lighting
    def add_area_light(name, location, energy, size, color=(1.0, 1.0, 1.0), target=(0.0, 0.0, 2.8)):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(location)
        direction = Vector(target) - lobj.location
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return lobj

    add_area_light("Key_Light", (5.0, -6.0, 7.5), energy=650.0, size=4.0, color=(1.0, 0.96, 0.90))
    add_area_light("Fill_Light", (-5.5, -4.5, 4.5), energy=220.0, size=5.0, color=(0.78, 0.88, 1.0))
    add_area_light("Rim_Light", (-2.0, 5.5, 6.0), energy=450.0, size=3.0, color=(0.90, 0.95, 1.0))

    # Framed Camera
    target_empty = bpy.data.objects.new("Camera_Target", None)
    bpy.context.collection.objects.link(target_empty)
    target_empty.location = (0.0, 0.0, 2.7)

    cam_data = bpy.data.cameras.new("Main_Camera")
    cam_data.lens = 32.0
    cam_obj = bpy.data.objects.new("Main_Camera", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = (5.5, -10.5, 4.2)

    track = cam_obj.constraints.new(type="TRACK_TO")
    track.target = target_empty
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    bpy.context.scene.camera = cam_obj


def iter_action_fcurves(action):
    if action is None:
        return
    if hasattr(action, "fcurves"):
        for fc in action.fcurves:
            yield fc
    if hasattr(action, "layers"):
        for layer in action.layers:
            for strip in getattr(layer, "strips", []):
                for cb in getattr(strip, "channelbags", []):
                    for fc in getattr(cb, "fcurves", []):
                        yield fc


def apply_preset_keyframes(arm_obj, preset_data):
    scene = bpy.context.scene
    scene.render.fps = int(preset_data.get("fps", 30))
    scene.frame_start = 0
    scene.frame_end = int(preset_data.get("duration_frames", 30))

    frame_interp_map = {}

    for kf in preset_data.get("keyframes", []):
        frame = int(kf["frame"])
        interp = kf.get("interpolation", "BEZIER")
        frame_interp_map[frame] = interp
        bones = kf.get("bones", {})

        for bone_name, tr in bones.items():
            pb = arm_obj.pose.bones.get(bone_name)
            if not pb:
                continue
            loc = tr.get("location", [0.0, 0.0, 0.0])
            rot_deg = tr.get("rotation_deg", [0.0, 0.0, 0.0])
            scl = tr.get("scale", [1.0, 1.0, 1.0])

            pb.location = Vector(loc)
            pb.rotation_euler = Euler(
                (math.radians(rot_deg[0]), math.radians(rot_deg[1]), math.radians(rot_deg[2])),
                "XYZ",
            )
            pb.scale = Vector(scl)

            pb.keyframe_insert(data_path="location", frame=frame)
            pb.keyframe_insert(data_path="rotation_euler", frame=frame)
            pb.keyframe_insert(data_path="scale", frame=frame)

    action = arm_obj.animation_data.action if arm_obj.animation_data else None
    for fc in iter_action_fcurves(action):
        for kp in fc.keyframe_points:
            f = int(round(kp.co.x))
            if f in frame_interp_map:
                kp.interpolation = frame_interp_map[f]


def configure_eevee_and_render(out_path, frame):
    scene = bpy.context.scene
    scene.frame_set(frame)

    # Safely select EEVEE across Blender 4.x / 5.1
    engine_items = {
        item.identifier
        for item in scene.render.bl_rna.properties["engine"].enum_items
    }
    if "BLENDER_EEVEE" in engine_items:
        scene.render.engine = "BLENDER_EEVEE"
    elif "BLENDER_EEVEE_NEXT" in engine_items:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    elif "BLENDER_EEVEE" in engine_items:
        scene.render.engine = "BLENDER_EEVEE"

    if hasattr(scene, "eevee"):
        if hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = 16

    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    out_dir = os.path.dirname(os.path.abspath(out_path))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    scene.render.filepath = os.path.abspath(out_path)
    bpy.ops.render.render(write_still=True)


def main():
    args = parse_args()
    with open(args.preset, "r", encoding="utf-8") as f:
        preset_data = json.load(f)

    clear_scene()
    arm_obj = build_r6_character()
    setup_environment_and_lighting()
    apply_preset_keyframes(arm_obj, preset_data)

    if args.motion_track and os.path.exists(args.motion_track):
        with open(args.motion_track, "r", encoding="utf-8") as mf:
            _ = json.load(mf)

    configure_eevee_and_render(args.out_still, args.frame)
    print(f"[blender_r6_rig] Rendered frame {args.frame} to {args.out_still}")


if __name__ == "__main__":
    main()
