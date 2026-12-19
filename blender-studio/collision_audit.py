"""Every-frame BVHTree collision, head-clearance, prop-grip & foot-grounding audit gate."""
import json
import os
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def _world_center(obj, depsgraph) -> Vector:
    eval_obj = obj.evaluated_get(depsgraph)
    mat = eval_obj.matrix_world
    corners = [mat @ Vector(c) for c in eval_obj.bound_box]
    return sum(corners, Vector((0.0, 0.0, 0.0))) / 8.0


def _world_bvh(obj, depsgraph):
    eval_obj = obj.evaluated_get(depsgraph)
    mesh = eval_obj.to_mesh()
    try:
        mat = eval_obj.matrix_world
        verts = [mat @ v.co for v in mesh.vertices]
        polys = [p.vertices[:] for p in mesh.polygons]
        return BVHTree.FromPolygons(verts, polys)
    finally:
        eval_obj.to_mesh_clear()


def _min_world_z(obj, depsgraph) -> float:
    eval_obj = obj.evaluated_get(depsgraph)
    mesh = eval_obj.to_mesh()
    try:
        mat = eval_obj.matrix_world
        return min((mat @ v.co).z for v in mesh.vertices)
    finally:
        eval_obj.to_mesh_clear()


def audit_scene_every_frame(
    scene,
    arm,
    parts: dict,
    prop_obj=None,
    hold_range=None,
    prop_radius: float = 0.22,
    obstacles=None,
    max_grip_err: float = 0.06,
    out_json: str = None,
):
    """Evaluates EVERY frame [frame_start..frame_end]. Raises RuntimeError if any gate fails."""
    obstacles = obstacles or []
    arm_meshes = [
        parts["UpperArm_L"], parts["ForeArm_L"], parts["Hand_L"],
        parts["UpperArm_R"], parts["ForeArm_R"], parts["Hand_R"],
    ]
    head_meshes = [parts["Head"], parts["Headband"]]
    body_meshes = [
        parts["Torso"], parts["Head"],
        parts["Thigh_L"], parts["Shin_L"], parts["Boot_L"],
        parts["Thigh_R"], parts["Shin_R"], parts["Boot_R"],
    ]

    arm_head_hits = []
    obstacle_hits = []
    foot_penetrations = []
    face_detachments = []
    grip_failures = []
    max_seen_grip_err = 0.0

    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()

        # 1. Arm vs Head/Headband BVH overlap
        h_bvhs = [_world_bvh(h, deps) for h in head_meshes]
        for a in arm_meshes:
            ab = _world_bvh(a, deps)
            for hb in h_bvhs:
                if ab.overlap(hb):
                    arm_head_hits.append({"frame": f, "part": a.name})
                    break

        # 2. Body vs solid obstacle BVH overlap
        if obstacles:
            o_bvhs = [(o.name, _world_bvh(o, deps)) for o in obstacles]
            for b in body_meshes:
                bb = _world_bvh(b, deps)
                for oname, ob in o_bvhs:
                    if bb.overlap(ob):
                        obstacle_hits.append({"frame": f, "part": b.name, "obstacle": oname})

        # 3. Foot grounding check
        for boot_key in ("Boot_L", "Boot_R"):
            mz = _min_world_z(parts[boot_key], deps)
            if mz < -0.04:
                foot_penetrations.append({"frame": f, "foot": boot_key, "min_z": round(mz, 4)})

        # 4. Face attachment check (prevents floating brows/mouth/eyes)
        if "Head" in parts:
            head_c = _world_center(parts["Head"], deps)
            for face_key in ("Eye_L", "Eye_R", "Brow_L", "Brow_R", "Mouth"):
                if face_key in parts:
                    d = (_world_center(parts[face_key], deps) - head_c).length
                    if d < 0.24 or d > 0.42:
                        face_detachments.append({"frame": f, "part": face_key, "dist": round(d, 4)})

        # 5. Two-hand prop grip distance check during hold_range
        if prop_obj is not None and hold_range is not None:
            f0, f1 = hold_range
            if f0 <= f <= f1:
                prop_pos = prop_obj.evaluated_get(deps).matrix_world.translation
                for side in ("L", "R"):
                    pb = arm.pose.bones[f"ForeArm.{side}"]
                    hand_world = arm.matrix_world @ pb.tail
                    dist = (hand_world - prop_pos).length
                    err = abs(dist - prop_radius)
                    if err > max_seen_grip_err:
                        max_seen_grip_err = err
                    if err > max_grip_err:
                        grip_failures.append({
                            "frame": f,
                            "hand": side,
                            "dist": round(dist, 4),
                            "err": round(err, 4),
                        })

    report = {
        "frames_checked": scene.frame_end - scene.frame_start + 1,
        "arm_head_overlaps": len(arm_head_hits),
        "obstacle_overlaps": len(obstacle_hits),
        "foot_penetrations": len(foot_penetrations),
        "face_detachments": len(face_detachments),
        "grip_failures": len(grip_failures),
        "max_grip_error_m": round(max_seen_grip_err, 4),
        "samples": {
            "arm_head": arm_head_hits[:10],
            "obstacle": obstacle_hits[:10],
            "foot": foot_penetrations[:10],
            "face": face_detachments[:10],
            "grip": grip_failures[:10],
        },
        "passed": (
            len(arm_head_hits) == 0
            and len(obstacle_hits) == 0
            and len(foot_penetrations) == 0
            and len(face_detachments) == 0
            and len(grip_failures) == 0
        ),
    }

    if out_json:
        os.makedirs(os.path.dirname(out_json), exist_ok=True)
        with open(out_json, "w", encoding="utf-8") as fp:
            json.dump(report, fp, indent=2)

    print("QA_AUDIT_SUMMARY:", json.dumps({k: report[k] for k in ("frames_checked", "arm_head_overlaps", "obstacle_overlaps", "foot_penetrations", "face_detachments", "grip_failures", "max_grip_error_m", "passed")}))
    if not report["passed"]:
        raise RuntimeError(f"QA_AUDIT_FAILED: {json.dumps(report)}")
    return report
