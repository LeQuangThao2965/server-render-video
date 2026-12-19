"""True 2-Bone IK Blender 5.1 Armature rig for Rick's Clips style with head clearance & zero-slip prop grip."""
import math
import bpy
from mathutils import Vector
from shaders_toon import add_inverted_hull_outline, make_toon_material


def _assign_to_bone(obj, arm, bone_name: str):
    """Rigidly binds a mesh to a bone via Armature modifier + vertex group (pivot at bone HEAD)."""
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add([v.index for v in obj.data.vertices], 1.0, "REPLACE")
    mod = obj.modifiers.new(name="Armature", type="ARMATURE")
    mod.object = arm
    obj.parent = arm
    obj.matrix_parent_inverse = arm.matrix_world.inverted()


def _make_capsule(name, radius, length, loc, rot, mat, outline_t=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=length, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if outline_t > 0:
        add_inverted_hull_outline(obj, outline_t)
    return obj


def build_rick_rig(
    name: str = "RickRig",
    location=(0.0, 0.0, 0.0),
    vest_color=(0.06, 0.46, 0.43, 1.0),
    hat_color=(0.94, 0.27, 0.27, 1.0),
):
    """Builds a 2-Bone IK Armature character facing -Y (Z up). Returns (arm, parts)."""
    mat_white = make_toon_material("Mat_RickHead", (0.98, 0.98, 0.99, 1.0), 0.85)
    mat_ink = make_toon_material("Mat_RickLimb", (0.04, 0.05, 0.08, 1.0), 0.5)
    mat_vest = make_toon_material(f"Mat_RickVest_{name}", vest_color, 0.72)
    mat_hat = make_toon_material(f"Mat_RickHat_{name}", hat_color, 0.72)
    mat_boot = make_toon_material("Mat_RickBoot", (0.35, 0.16, 0.06, 1.0), 0.68)

    bpy.ops.object.armature_add(enter_editmode=True, location=location)
    arm = bpy.context.active_object
    arm.name = name
    eb = arm.data.edit_bones
    eb.remove(eb[0])

    def add_bone(bname, head, tail, parent=None, connect=False, deform=True):
        b = eb.new(bname)
        b.head = head
        b.tail = tail
        b.use_deform = deform
        if parent is not None:
            b.parent = parent
            b.use_connect = connect
        return b

    # Master Root
    root = add_bone("Root", (0, 0, 0), (0, -0.3, 0), deform=False)

    # Spine & Head
    pelvis = add_bone("Pelvis", (0, 0, 0.88), (0, 0, 1.05), root)
    spine = add_bone("Spine", (0, 0, 1.05), (0, 0, 1.52), pelvis, True)
    head = add_bone("Head", (0, 0, 1.52), (0, 0, 2.22), spine, True)

    # Face Bones (parented to Head so expressions animate strictly via PoseBones, never object transforms)
    add_bone("Brow.L", (0.105, -0.315, 1.975), (0.105, -0.365, 1.975), head, deform=True)
    add_bone("Brow.R", (-0.105, -0.315, 1.975), (-0.105, -0.365, 1.975), head, deform=True)
    add_bone("Mouth", (0.0, -0.318, 1.77), (0.0, -0.368, 1.77), head, deform=True)

    # Arms (shoulder X = ±0.29 for wide clearance around head r=0.33, lengthened for tighter two-hand reach)
    arm_l_up = add_bone("UpperArm.L", (0.29, 0.0, 1.46), (0.33, -0.30, 1.22), spine)
    arm_l_lo = add_bone("ForeArm.L", (0.33, -0.30, 1.22), (0.29, -0.68, 1.22), arm_l_up, True)

    arm_r_up = add_bone("UpperArm.R", (-0.29, 0.0, 1.46), (-0.33, -0.30, 1.22), spine)
    arm_r_lo = add_bone("ForeArm.R", (-0.33, -0.30, 1.22), (-0.29, -0.68, 1.22), arm_r_up, True)

    # Legs (slight forward knee pre-bend for reliable IK)
    leg_l_up = add_bone("Thigh.L", (0.12, 0.0, 0.88), (0.12, -0.04, 0.46), pelvis)
    leg_l_lo = add_bone("Shin.L", (0.12, -0.04, 0.46), (0.12, 0.0, 0.06), leg_l_up, True)

    leg_r_up = add_bone("Thigh.R", (-0.12, 0.0, 0.88), (-0.12, -0.04, 0.46), pelvis)
    leg_r_lo = add_bone("Shin.R", (-0.12, -0.04, 0.46), (-0.12, 0.0, 0.06), leg_r_up, True)

    # IK Control Bones (parented to Root so IK follows character while remaining independent)
    add_bone("IK_Hand.L", (0.29, -0.68, 1.22), (0.29, -0.82, 1.22), root, deform=False)
    add_bone("IK_Hand.R", (-0.29, -0.68, 1.22), (-0.29, -0.82, 1.22), root, deform=False)
    add_bone("Pole_Elbow.L", (0.98, 0.25, 1.38), (1.08, 0.25, 1.38), root, deform=False)
    add_bone("Pole_Elbow.R", (-0.98, 0.25, 1.38), (-1.08, 0.25, 1.38), root, deform=False)

    add_bone("IK_Foot.L", (0.12, 0.0, 0.06), (0.12, -0.18, 0.06), root, deform=False)
    add_bone("IK_Foot.R", (-0.12, 0.0, 0.06), (-0.12, -0.18, 0.06), root, deform=False)
    add_bone("Pole_Knee.L", (0.14, -0.95, 0.48), (0.14, -1.1, 0.48), root, deform=False)
    add_bone("Pole_Knee.R", (-0.14, -0.95, 0.48), (-0.14, -1.1, 0.48), root, deform=False)

    bpy.ops.object.mode_set(mode="POSE")
    # Attach 2-Bone IK Constraints
    for side, p_ang in [("L", 0.0), ("R", math.pi)]:
        ik = arm.pose.bones[f"ForeArm.{side}"].constraints.new(type="IK")
        ik.target = arm
        ik.subtarget = f"IK_Hand.{side}"
        ik.pole_target = arm
        ik.pole_subtarget = f"Pole_Elbow.{side}"
        ik.pole_angle = p_ang
        ik.chain_count = 2

        ik_f = arm.pose.bones[f"Shin.{side}"].constraints.new(type="IK")
        ik_f.target = arm
        ik_f.subtarget = f"IK_Foot.{side}"
        ik_f.pole_target = arm
        ik_f.pole_subtarget = f"Pole_Knee.{side}"
        ik_f.pole_angle = -math.pi / 2
        ik_f.chain_count = 2

    bpy.ops.object.mode_set(mode="OBJECT")
    loc = arm.location
    parts = {}

    # Helper to build capsule directly between two rest-pose points
    def make_segment(key, p1, p2, radius, mat):
        v1, v2 = Vector(p1), Vector(p2)
        mid = (v1 + v2) * 0.5 + Vector(loc)
        diff = v2 - v1
        length = diff.length
        quat = diff.normalized().to_track_quat("Z", "Y")
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=radius, depth=length, location=mid)
        obj = bpy.context.active_object
        obj.name = f"{name}_{key}"
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = quat
        bpy.ops.object.shade_smooth()
        obj.data.materials.append(mat)
        parts[key] = obj
        return obj

    # Torso Vest
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=0.23, depth=0.52, location=(loc.x, loc.y, loc.z + 1.24)
    )
    torso = bpy.context.active_object
    torso.name = f"{name}_Torso"
    bpy.ops.object.shade_smooth()
    torso.data.materials.append(mat_vest)
    add_inverted_hull_outline(torso, 0.022)
    _assign_to_bone(torso, arm, "Spine")
    parts["Torso"] = torso

    # Round White Head (r=0.33, center z=1.88)
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=28, ring_count=20, radius=0.33, location=(loc.x, loc.y, loc.z + 1.88)
    )
    head_mesh = bpy.context.active_object
    head_mesh.name = f"{name}_Head"
    bpy.ops.object.shade_smooth()
    head_mesh.data.materials.append(mat_white)
    add_inverted_hull_outline(head_mesh, 0.024)
    _assign_to_bone(head_mesh, arm, "Head")
    parts["Head"] = head_mesh

    # Headband
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=0.342, depth=0.09, location=(loc.x, loc.y, loc.z + 2.04)
    )
    band = bpy.context.active_object
    band.name = f"{name}_Headband"
    bpy.ops.object.shade_smooth()
    band.data.materials.append(mat_hat)
    add_inverted_hull_outline(band, 0.016)
    _assign_to_bone(band, arm, "Head")
    parts["Headband"] = band

    # Eyes, Brows & Mouth on -Y face
    for side, ex in [("L", 0.105), ("R", -0.105)]:
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=8, radius=0.04, location=(loc.x + ex, loc.y - 0.305, loc.z + 1.90)
        )
        eye = bpy.context.active_object
        eye.name = f"{name}_Eye_{side}"
        eye.data.materials.append(mat_ink)
        _assign_to_bone(eye, arm, "Head")
        parts[f"Eye_{side}"] = eye

        bpy.ops.mesh.primitive_cube_add(
            size=1.0, location=(loc.x + ex, loc.y - 0.312, loc.z + 1.975)
        )
        brow = bpy.context.active_object
        brow.name = f"{name}_Brow_{side}"
        brow.scale = (0.09, 0.022, 0.022)
        bpy.ops.object.transform_apply(scale=True)
        brow.data.materials.append(mat_ink)
        _assign_to_bone(brow, arm, f"Brow.{side}")
        parts[f"Brow_{side}"] = brow

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc.x, loc.y - 0.315, loc.z + 1.77))
    mouth = bpy.context.active_object
    mouth.name = f"{name}_Mouth"
    mouth.scale = (0.13, 0.028, 0.028)
    bpy.ops.object.transform_apply(scale=True)
    mouth.data.materials.append(mat_ink)
    _assign_to_bone(mouth, arm, "Mouth")
    parts["Mouth"] = mouth

    # Arm segments + Hand spheres
    _assign_to_bone(make_segment("UpperArm_L", (0.29, 0.0, 1.46), (0.33, -0.30, 1.22), 0.044, mat_ink), arm, "UpperArm.L")
    _assign_to_bone(make_segment("ForeArm_L", (0.33, -0.30, 1.22), (0.29, -0.68, 1.22), 0.040, mat_ink), arm, "ForeArm.L")
    _assign_to_bone(make_segment("UpperArm_R", (-0.29, 0.0, 1.46), (-0.33, -0.30, 1.22), 0.044, mat_ink), arm, "UpperArm.R")
    _assign_to_bone(make_segment("ForeArm_R", (-0.33, -0.30, 1.22), (-0.29, -0.68, 1.22), 0.040, mat_ink), arm, "ForeArm.R")

    for side, hx in [("L", 0.29), ("R", -0.29)]:
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=8, radius=0.052, location=(loc.x + hx, loc.y - 0.68, loc.z + 1.22)
        )
        hand = bpy.context.active_object
        hand.name = f"{name}_Hand_{side}"
        hand.data.materials.append(mat_ink)
        _assign_to_bone(hand, arm, f"ForeArm.{side}")
        parts[f"Hand_{side}"] = hand

    # Leg segments + Boots
    _assign_to_bone(make_segment("Thigh_L", (0.12, 0.0, 0.88), (0.12, -0.04, 0.46), 0.046, mat_ink), arm, "Thigh.L")
    _assign_to_bone(make_segment("Shin_L", (0.12, -0.04, 0.46), (0.12, 0.0, 0.06), 0.042, mat_ink), arm, "Shin.L")
    _assign_to_bone(make_segment("Thigh_R", (-0.12, 0.0, 0.88), (-0.12, -0.04, 0.46), 0.046, mat_ink), arm, "Thigh.R")
    _assign_to_bone(make_segment("Shin_R", (-0.12, -0.04, 0.46), (-0.12, 0.0, 0.06), 0.042, mat_ink), arm, "Shin.R")

    for side, lx in [("L", 0.12), ("R", -0.12)]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc.x + lx, loc.y - 0.06, loc.z + 0.045))
        boot = bpy.context.active_object
        boot.name = f"{name}_Boot_{side}"
        boot.scale = (0.09, 0.18, 0.08)
        bpy.ops.object.transform_apply(scale=True)
        boot.data.materials.append(mat_boot)
        add_inverted_hull_outline(boot, 0.012)
        _assign_to_bone(boot, arm, f"Shin.{side}")
        parts[f"Boot_{side}"] = boot

    return arm, parts


def key_ik_world_pos(arm, bone_name: str, world_pos, frame: int):
    """Places a Root-parented IK control bone at exact world_pos using PoseBone.matrix."""
    bpy.context.scene.frame_set(frame)
    pb = arm.pose.bones[bone_name]
    mat_local = pb.bone.matrix_local
    # Desired bone head in armature local space at this frame
    desired_local = arm.matrix_world.inverted() @ Vector(world_pos)
    pb.location = mat_local.inverted().to_3x3() @ (desired_local - mat_local.translation)
    pb.keyframe_insert(data_path="location", frame=frame)


def animate_walk_cycle_ik(
    arm,
    start_frame: int,
    end_frame: int,
    start_pos,
    end_pos,
    step_frames: int = 12,
    stride_height: float = 0.14,
):
    """Keyframes Root travel with alternating IK_Foot steps, Pelvis bob, and opposite arm swing."""
    sx, sy, sz = start_pos
    ex, ey, ez = end_pos
    arm.location = start_pos
    arm.keyframe_insert(data_path="location", frame=start_frame)
    arm.location = end_pos
    arm.keyframe_insert(data_path="location", frame=end_frame)

    pelvis = arm.pose.bones["Pelvis"]
    total = max(1, end_frame - start_frame)
    n_steps = max(1, round(total / step_frames))
    dt = total / n_steps

    def root_at(f):
        t = max(0.0, min(1.0, (f - start_frame) / total))
        return Vector((sx + (ex - sx) * t, sy + (ey - sy) * t, sz + (ez - sz) * t))

    # Planted initial stance
    key_ik_world_pos(arm, "IK_Foot.L", (sx + 0.12, sy, 0.06), start_frame)
    key_ik_world_pos(arm, "IK_Foot.R", (sx - 0.12, sy, 0.06), start_frame)
    pelvis.location = (0.0, 0.0, 0.0)
    pelvis.keyframe_insert(data_path="location", frame=start_frame)

    for i in range(n_steps):
        f0 = int(round(start_frame + i * dt))
        f1 = int(round(start_frame + (i + 1) * dt))
        fmid = (f0 + f1) // 2
        swing_left = (i % 2 == 0)
        swing_foot = "IK_Foot.L" if swing_left else "IK_Foot.R"
        plant_foot = "IK_Foot.R" if swing_left else "IK_Foot.L"
        swing_x = 0.12 if swing_left else -0.12
        plant_x = -0.12 if swing_left else 0.12

        r0 = root_at(f0)
        rm = root_at(fmid)
        r1 = root_at(f1)

        # Keep planted foot locked to the ground at its stance position
        key_ik_world_pos(arm, plant_foot, (r0.x + plant_x, r0.y, 0.06), f0)
        key_ik_world_pos(arm, plant_foot, (r0.x + plant_x, r0.y, 0.06), f1)

        # Swing foot lifts at mid-stride and lands ahead at r1
        key_ik_world_pos(arm, swing_foot, (rm.x + swing_x, rm.y, 0.06 + stride_height), fmid)
        key_ik_world_pos(arm, swing_foot, (r1.x + swing_x, r1.y, 0.06), f1)

        # Subtle vertical Pelvis bob
        pelvis.location = (0.0, 0.0, 0.035)
        pelvis.keyframe_insert(data_path="location", frame=fmid)
        pelvis.location = (0.0, 0.0, -0.025)
        pelvis.keyframe_insert(data_path="location", frame=f1)

        # Opposite arm swing
        swing_arm_fwd = 0.22 if swing_left else -0.22
        key_ik_world_pos(arm, "IK_Hand.L", (rm.x + 0.34, rm.y - 0.12 + swing_arm_fwd, 1.02), fmid)
        key_ik_world_pos(arm, "IK_Hand.R", (rm.x - 0.34, rm.y - 0.12 - swing_arm_fwd, 1.02), fmid)

    # Settle cleanly at end_frame with both feet planted
    key_ik_world_pos(arm, "IK_Foot.L", (ex + 0.12, ey, 0.06), end_frame)
    key_ik_world_pos(arm, "IK_Foot.R", (ex - 0.12, ey, 0.06), end_frame)
    pelvis.location = (0.0, 0.0, 0.0)
    pelvis.keyframe_insert(data_path="location", frame=end_frame)


def drive_two_hand_grip(arm, prop_obj, prop_radius: float, keyframes: list, head_center_z: float = 1.88):
    """
    Locks BOTH IK hands to the exact left & right surfaces of prop_obj on every keyframe.
    keyframes: list of (frame, (x, y, z)) tuples in world space.
    Automatically clamps prop away from the head collision sphere.
    """
    grip_x = prop_radius
    spine = arm.pose.bones["Spine"]
    spine.rotation_mode = "XYZ"
    n = max(1, len(keyframes) - 1)
    for idx, (frame, pos) in enumerate(keyframes):
        px, py, pz = pos
        # Enforce minimum clearance from head sphere
        head_pos = Vector((arm.location.x, arm.location.y, arm.location.z + head_center_z))
        # Use simple y-offset clamp when elevated near head height
        if abs(pz - head_pos.z) < (0.33 + prop_radius + 0.12) and abs(py - head_pos.y) < (0.33 + prop_radius + 0.22):
            py = head_pos.y - (0.33 + prop_radius + 0.24)
        prop_obj.location = (px, py, pz)
        prop_obj.keyframe_insert(data_path="location", frame=frame)
        key_ik_world_pos(arm, "IK_Hand.L", (px + grip_x, py, pz), frame)
        key_ik_world_pos(arm, "IK_Hand.R", (px - grip_x, py, pz), frame)
        # Subtle spine counterbalance (-8 deg forward to +10 deg back at apex)
        t = idx / n
        tilt_deg = -6.0 + 14.0 * math.sin(t * math.pi)
        spine.rotation_euler = (math.radians(tilt_deg), 0.0, 0.0)
        spine.keyframe_insert(data_path="rotation_euler", frame=frame)


def key_expression(arm, expr: str, frame: int):
    """Keyframes 3D Brow.L, Brow.R & Mouth PoseBones (never object transforms)."""
    brow_l = arm.pose.bones["Brow.L"]
    brow_r = arm.pose.bones["Brow.R"]
    mouth = arm.pose.bones["Mouth"]
    for pb in (brow_l, brow_r, mouth):
        pb.rotation_mode = "XYZ"
    if expr == "focused":
        brow_l.rotation_euler = (0.0, math.radians(-16), 0.0)
        brow_r.rotation_euler = (0.0, math.radians(16), 0.0)
        mouth.scale = (0.85, 1.0, 0.85)
    elif expr == "effort":
        brow_l.rotation_euler = (0.0, math.radians(-24), 0.0)
        brow_r.rotation_euler = (0.0, math.radians(24), 0.0)
        mouth.scale = (1.15, 1.0, 2.2)
    elif expr == "triumph":
        brow_l.rotation_euler = (0.0, math.radians(14), 0.0)
        brow_r.rotation_euler = (0.0, math.radians(-14), 0.0)
        mouth.scale = (1.35, 1.0, 1.7)
    else:
        brow_l.rotation_euler = (0.0, 0.0, 0.0)
        brow_r.rotation_euler = (0.0, 0.0, 0.0)
        mouth.scale = (1.0, 1.0, 1.0)
    for pb in (brow_l, brow_r, mouth):
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)
        pb.keyframe_insert(data_path="scale", frame=frame)
