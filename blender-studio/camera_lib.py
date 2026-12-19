"""Tracked multi-shot camera choreography library for Blender 5.1."""
import bpy


def create_tracked_camera(scene, name: str = "MainCam", lens: float = 34.0):
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 1.2))
    target = bpy.context.active_object
    target.name = f"{name}_Target"

    bpy.ops.object.camera_add(location=(2.8, -5.2, 2.2))
    cam = bpy.context.active_object
    cam.name = name
    cam.data.lens = lens
    cam.data.clip_start = 0.1
    cam.data.clip_end = 100.0

    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    scene.camera = cam
    return cam, target


def _set_interp(obj, data_path: str, frame: int, interp: str):
    if not obj.animation_data or not obj.animation_data.action:
        return
    act = obj.animation_data.action
    # Blender 5.1 layered actions store fcurves in layers/strips or legacy act.fcurves
    fcurves = getattr(act, "fcurves", None)
    if fcurves is None:
        return
    for fc in fcurves:
        if fc.data_path == data_path:
            for kp in fc.keyframe_points:
                if abs(kp.co.x - frame) < 0.01:
                    kp.interpolation = interp


def key_shot(cam, target, frame: int, cam_loc, target_loc, lens: float = None, interp: str = "BEZIER"):
    cam.location = cam_loc
    cam.keyframe_insert(data_path="location", frame=frame)
    _set_interp(cam, "location", frame, interp)

    target.location = target_loc
    target.keyframe_insert(data_path="location", frame=frame)
    _set_interp(target, "location", frame, interp)

    if lens is not None:
        cam.data.lens = lens
        cam.data.keyframe_insert(data_path="lens", frame=frame)
        _set_interp(cam.data, "lens", frame, interp)
