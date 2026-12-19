#!/usr/bin/env python3
"""
Headless Blender 5.1 Articulated Blocky R15 Rig & Preview Renderer.
Uses world-aligned Pivot Empties (+X right, -Y forward, +Z up) so Euler
rotations never flip or pretzel, plus BVHTree self-collision & stage audit.
"""

import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser(description="Render R15 pose still in Blender 5.1")
    p.add_argument("--preset", required=True)
    p.add_argument(
        "--env-spec",
        default="projects/research-vault/roblox-animation/environments/environment_spec.json",
    )
    p.add_argument("--out-still", required=True)
    p.add_argument("--frame", type=int, default=18)
    return p.parse_args(argv)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.32, metallic=0.08, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_empty(name, location, parent=None):
    emp = bpy.data.objects.new(name, None)
    emp.empty_display_type = "PLAIN_AXES"
    emp.empty_display_size = 0.2
    emp.location = Vector(location)
    emp.rotation_mode = "XYZ"
    bpy.context.collection.objects.link(emp)
    if parent is not None:
        emp.parent = parent
    return emp


def make_box(name, size, local_center, parent, mat, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (size[0], size[1], size[2])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.parent = parent
    obj.location = Vector(local_center)
    if mat:
        obj.data.materials.append(mat)
    if bevel > 0:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = bevel
        bev.segments = 2
    return obj


def build_r15_pivot_rig():
    mat_armor = make_mat("R15_Armor", (0.13, 0.14, 0.18, 1.0), roughness=0.32, metallic=0.2)
    mat_accent = make_mat("R15_Accent", (0.82, 0.14, 0.18, 1.0), roughness=0.30, metallic=0.1)
    mat_skin = make_mat("R15_Skin", (0.95, 0.76, 0.62, 1.0), roughness=0.40)
    mat_visor = make_mat("R15_Visor", (1.0, 0.65, 0.10, 1.0), roughness=0.15, emission=(1.0, 0.55, 0.05, 1.0), emission_strength=3.5)
    mat_face = make_mat("R15_Face", (0.04, 0.04, 0.05, 1.0), roughness=0.2)
    mat_white = make_mat("R15_White", (0.98, 0.98, 0.98, 1.0), roughness=0.2)
    mat_blade = make_mat("R15_Blade", (0.88, 0.92, 0.98, 1.0), roughness=0.18, metallic=0.85, emission=(1.0, 0.65, 0.1, 1.0), emission_strength=0.4)
    mat_gold = make_mat("R15_Gold", (0.85, 0.68, 0.22, 1.0), roughness=0.25, metallic=0.85)

    pivots = {}
    meshes = {}

    # World-aligned Z-up (+X right, -Y forward, +Z up)
    lt = make_empty("LowerTorso", (0.0, 0.0, 2.225))
    pivots["LowerTorso"] = lt
    meshes["LowerTorso"] = make_box("LowerTorso_Mesh", (1.95, 1.00, 0.45), (0, 0, 0), lt, mat_armor)

    ut = make_empty("UpperTorso", (0.0, 0.0, 0.225), parent=lt)
    pivots["UpperTorso"] = ut
    meshes["UpperTorso"] = make_box("UpperTorso_Mesh", (2.00, 1.00, 1.55), (0, 0, 0.775), ut, mat_accent)

    hd = make_empty("Head", (0.0, 0.0, 1.55), parent=ut)
    pivots["Head"] = hd
    meshes["Head"] = make_box("Head_Mesh", (1.20, 1.20, 1.20), (0, 0, 0.60), hd, mat_skin)

    # Headband cleanly ABOVE eyes (z = +1.04 relative to neck)
    make_box("Head_Visor", (1.24, 1.24, 0.18), (0, 0, 1.04), hd, mat_visor, bevel=0.01)
    # Crisp readable face on -Y front
    make_box("Eye_L", (0.16, 0.05, 0.22), (-0.26, -0.60, 0.68), hd, mat_face, bevel=0.005)
    make_box("Eye_R", (0.16, 0.05, 0.22), (0.26, -0.60, 0.68), hd, mat_face, bevel=0.005)
    make_box("Glint_L", (0.05, 0.05, 0.06), (-0.29, -0.61, 0.73), hd, mat_white, bevel=0.0)
    make_box("Glint_R", (0.05, 0.05, 0.06), (0.23, -0.61, 0.73), hd, mat_white, bevel=0.0)
    make_box("Brow_L", (0.24, 0.05, 0.06), (-0.26, -0.61, 0.84), hd, mat_face, bevel=0.0)
    make_box("Brow_R", (0.24, 0.05, 0.06), (0.26, -0.61, 0.84), hd, mat_face, bevel=0.0)
    make_box("Mouth", (0.34, 0.05, 0.07), (0.0, -0.60, 0.34), hd, mat_face, bevel=0.005)

    # Arms
    for side, sx in [("Left", -1.5), ("Right", 1.5)]:
        ua = make_empty(f"{side}UpperArm", (sx, 0.0, 1.45), parent=ut)
        pivots[f"{side}UpperArm"] = ua
        meshes[f"{side}UpperArm"] = make_box(f"{side}UpperArm_Mesh", (1.00, 1.00, 1.00), (0, 0, -0.45), ua, mat_accent)

        la = make_empty(f"{side}LowerArm", (0.0, 0.0, -0.95), parent=ua)
        pivots[f"{side}LowerArm"] = la
        meshes[f"{side}LowerArm"] = make_box(f"{side}LowerArm_Mesh", (0.96, 0.96, 0.85), (0, 0, -0.425), la, mat_armor)

        ha = make_empty(f"{side}Hand", (0.0, 0.0, -0.85), parent=la)
        pivots[f"{side}Hand"] = ha
        meshes[f"{side}Hand"] = make_box(f"{side}Hand_Mesh", (0.92, 0.92, 0.32), (0, 0, -0.16), ha, mat_skin)

    # Real Beveled Katana attached to RightHand pointing forward (-Y)
    make_box("Katana_Hilt", (0.14, 0.75, 0.14), (0.0, 0.25, -0.18), pivots["RightHand"], mat_armor, bevel=0.01)
    make_box("Katana_Tsuba", (0.38, 0.08, 0.38), (0.0, -0.14, -0.18), pivots["RightHand"], mat_gold, bevel=0.01)
    make_box("Katana_Blade", (0.06, 2.84, 0.16), (0.0, -1.60, -0.18), pivots["RightHand"], mat_blade, bevel=0.01)

    # Legs
    for side, sx in [("Left", -0.54), ("Right", 0.54)]:
        ul = make_empty(f"{side}UpperLeg", (sx, 0.0, -0.225), parent=lt)
        pivots[f"{side}UpperLeg"] = ul
        meshes[f"{side}UpperLeg"] = make_box(f"{side}UpperLeg_Mesh", (0.98, 0.98, 1.05), (0, 0, -0.525), ul, mat_armor)

        ll = make_empty(f"{side}LowerLeg", (0.0, 0.0, -1.05), parent=ul)
        pivots[f"{side}LowerLeg"] = ll
        meshes[f"{side}LowerLeg"] = make_box(f"{side}LowerLeg_Mesh", (0.94, 0.94, 0.90), (0, 0, -0.45), ll, mat_accent)

        ft = make_empty(f"{side}Foot", (0.0, 0.0, -0.90), parent=ll)
        pivots[f"{side}Foot"] = ft
        meshes[f"{side}Foot"] = make_box(f"{side}Foot_Mesh", (0.96, 1.05, 0.25), (0, -0.025, -0.125), ft, mat_armor)

    return pivots, meshes


def world_bvh(obj, depsgraph):
    eo = obj.evaluated_get(depsgraph)
    em = eo.to_mesh()
    verts = [eo.matrix_world @ v.co for v in em.vertices]
    polys = [tuple(p.vertices) for p in em.polygons]
    bvh = BVHTree.FromPolygons(verts, polys)
    eo.to_mesh_clear()
    return bvh


def audit_bvh_collisions(meshes, static_objects):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    stage_pen = 0
    self_pen = 0

    for name, lobj in meshes.items():
        bvh_l = world_bvh(lobj, depsgraph)
        eo = lobj.evaluated_get(depsgraph)
        em = eo.to_mesh()
        min_z = min((eo.matrix_world @ v.co).z for v in em.vertices)
        eo.to_mesh_clear()
        if min_z < -0.05:
            stage_pen += 1
        for sobj in static_objects:
            if sobj.name == "Baseplate_Floor":
                continue
            if bvh_l.overlap(world_bvh(sobj, depsgraph)):
                stage_pen += 1

    # Self-collision checks between non-adjacent limb pairs
    pairs = [
        ("RightHand", "Head"),
        ("RightLowerArm", "Head"),
        ("LeftHand", "Head"),
        ("LeftLowerArm", "Head"),
        ("LeftUpperLeg", "RightUpperLeg"),
        ("LeftLowerLeg", "RightLowerLeg"),
        ("LeftFoot", "RightFoot"),
    ]
    for a, b in pairs:
        if a in meshes and b in meshes:
            if world_bvh(meshes[a], depsgraph).overlap(world_bvh(meshes[b], depsgraph)):
                self_pen += 1

    if stage_pen == 0 and self_pen == 0:
        print("BVH_COLLISION_AUDIT: PASS (0 stage, 0 self-collisions)")
    else:
        print(f"BVH_COLLISION_AUDIT: FAIL ({stage_pen} stage, {self_pen} self-collisions)")
    return stage_pen + self_pen


def setup_environment():
    mat_floor = make_mat("Stone_Floor", (0.12, 0.16, 0.23, 1.0), roughness=0.8)
    bpy.ops.mesh.primitive_plane_add(size=45.0, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Baseplate_Floor"
    floor.data.materials.append(mat_floor)

    mat_parapet = make_mat("Parapet", (0.20, 0.25, 0.33, 1.0), roughness=0.85)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 6.2, 0.7))
    parapet = bpy.context.active_object
    parapet.name = "Rear_Parapet"
    parapet.scale = (36.0, 0.8, 1.4)
    bpy.ops.object.transform_apply(scale=True)
    parapet.data.materials.append(mat_parapet)

    # Torii Gate behind z/y = +9.5
    mat_torii = make_mat("Torii_Crimson", (0.72, 0.11, 0.11, 1.0), roughness=0.5)
    mat_dark = make_mat("Torii_Dark", (0.09, 0.09, 0.11, 1.0), roughness=0.5)
    for px in (-3.2, 3.2):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.38, depth=7.6, location=(px, 9.5, 3.8))
        bpy.context.active_object.data.materials.append(mat_torii)
    for bz, bw, bm in [(7.6, 9.2, mat_dark), (7.2, 8.4, mat_torii), (5.8, 7.4, mat_torii)]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 9.5, bz))
        b = bpy.context.active_object
        b.scale = (bw, 0.7, 0.45)
        bpy.ops.object.transform_apply(scale=True)
        b.data.materials.append(bm)

    # Lighting
    world = bpy.data.worlds.new("DuskWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.04, 0.07, 0.16, 1.0)
        bg.inputs["Strength"].default_value = 1.1

    def add_light(name, ltype, loc, rot, energy, color):
        ld = bpy.data.lights.new(name=name, type=ltype)
        ld.energy = energy
        ld.color = color
        lo = bpy.data.objects.new(name=name, object_data=ld)
        lo.location = loc
        lo.rotation_euler = Euler(tuple(math.radians(a) for a in rot), "XYZ")
        bpy.context.collection.objects.link(lo)

    add_light("Key_Front", "SUN", (4, -10, 12), (45, 0, 20), 2.8, (1.0, 0.96, 0.90))
    add_light("Rim_Cyan", "AREA", (-6, 5, 4), (70, 0, -135), 140.0, (0.2, 0.85, 1.0))
    add_light("Rim_Warm", "AREA", (6, 5, 4), (70, 0, 135), 140.0, (1.0, 0.55, 0.15))

    return [floor, parapet]


def apply_preset(pivots, preset_path, target_frame):
    with open(preset_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    for kf in data.get("keyframes", []):
        if int(kf.get("frame", 0)) == target_frame or kf == data["keyframes"][-1]:
            if int(kf.get("frame", 0)) <= target_frame:
                for bname, rot in kf.get("bones", {}).items():
                    if bname in pivots:
                        pivots[bname].rotation_euler = Euler(
                            tuple(math.radians(a) for a in rot), "XYZ"
                        )
                if "root_offset" in kf:
                    rx, ry, rz = kf["root_offset"]
                    pivots["LowerTorso"].location = Vector((rx, ry, 2.225 + rz))


def main():
    args = parse_args()
    clear_scene()
    static_objects = setup_environment()
    pivots, meshes = build_r15_pivot_rig()
    apply_preset(pivots, args.preset, args.frame)

    bpy.context.view_layer.update()
    audit_bvh_collisions(meshes, static_objects)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 35
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    cam.location = (2.8, -9.2, 3.3)
    direction = Vector((0.0, 0.0, 2.5)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in scene.render.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
    scene.render.resolution_x = 720
    scene.render.resolution_y = 1280
    scene.render.filepath = os.path.abspath(args.out_still)
    os.makedirs(os.path.dirname(scene.render.filepath), exist_ok=True)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
