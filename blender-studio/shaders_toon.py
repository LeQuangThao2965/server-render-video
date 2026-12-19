"""Blender 5.1 EEVEE stylized toon, procedural textured toon & PBR shader library."""
import bpy


def make_outline_material(name: str = "Mat_InkOutline", color=(0.02, 0.02, 0.04, 1.0)):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = color
    emit.inputs["Strength"].default_value = 1.0
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_toon_material(
    name: str,
    base_color=(1.0, 1.0, 1.0, 1.0),
    shadow_factor: float = 0.72,
    roughness: float = 0.45,
):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness

    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    dark = (
        base_color[0] * shadow_factor,
        base_color[1] * shadow_factor,
        base_color[2] * shadow_factor,
        1.0,
    )
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = dark
    ramp.color_ramp.elements[1].position = 0.42
    ramp.color_ramp.elements[1].color = base_color

    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = 1.0

    nt.links.new(bsdf.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_textured_toon_material(
    name: str,
    color_a=(0.82, 0.48, 0.22, 1.0),
    color_b=(0.68, 0.36, 0.16, 1.0),
    scale: float = 6.0,
    noise_type: str = "NOISE",
    shadow_factor: float = 0.68,
    coord_mode: str = "AUTO",
):
    """Procedural Noise or Brick pattern blended into crisp EEVEE cel-shading."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    texcoord = nt.nodes.new("ShaderNodeTexCoord")

    if noise_type == "BRICK":
        pat = nt.nodes.new("ShaderNodeTexBrick")
        pat.inputs["Scale"].default_value = scale
        pat.inputs["Color1"].default_value = color_a
        pat.inputs["Color2"].default_value = color_b
        pat.inputs["Mortar"].default_value = (
            color_b[0] * 0.45,
            color_b[1] * 0.45,
            color_b[2] * 0.45,
            1.0,
        )
        pat.inputs["Mortar Size"].default_value = 0.025
        brick_coord = "UV" if coord_mode in ("AUTO", "UV") else "Object"
        nt.links.new(texcoord.outputs[brick_coord], pat.inputs["Vector"])
        pat_col = pat.outputs["Color"]
    else:
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = scale
        noise.inputs["Detail"].default_value = 4.0
        noise_coord = "Object" if coord_mode in ("AUTO", "OBJECT") else "UV"
        nt.links.new(texcoord.outputs[noise_coord], noise.inputs["Vector"])
        mix_pat = nt.nodes.new("ShaderNodeValToRGB")
        mix_pat.color_ramp.elements[0].position = 0.35
        mix_pat.color_ramp.elements[0].color = color_b
        mix_pat.color_ramp.elements[1].position = 0.65
        mix_pat.color_ramp.elements[1].color = color_a
        nt.links.new(noise.outputs["Fac"], mix_pat.inputs["Fac"])
        pat_col = mix_pat.outputs["Color"]

    # Light intensity ramp (2-band cel shading)
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    light_ramp = nt.nodes.new("ShaderNodeValToRGB")
    light_ramp.color_ramp.interpolation = "CONSTANT"
    light_ramp.color_ramp.elements[0].position = 0.0
    light_ramp.color_ramp.elements[0].color = (shadow_factor, shadow_factor, shadow_factor, 1.0)
    light_ramp.color_ramp.elements[1].position = 0.42
    light_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(bsdf.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], light_ramp.inputs["Fac"])

    mult = nt.nodes.new("ShaderNodeMix")
    mult.data_type = "RGBA"
    mult.blend_type = "MULTIPLY"
    mult.inputs["Factor"].default_value = 1.0
    nt.links.new(pat_col, mult.inputs[6])
    nt.links.new(light_ramp.outputs["Color"], mult.inputs[7])

    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = 1.0
    nt.links.new(mult.outputs[2], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_pbr_material(
    name: str,
    base_color=(0.5, 0.5, 0.5, 1.0),
    metallic: float = 0.0,
    roughness: float = 0.6,
    emission_color=None,
    emission_strength: float = 0.0,
):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission_color is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission_color
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_inverted_hull_outline(obj, thickness: float = 0.025, mat_name: str = "Mat_InkOutline"):
    outline_mat = make_outline_material(mat_name)
    if outline_mat.name not in [m.name for m in obj.data.materials if m]:
        obj.data.materials.append(outline_mat)
    idx = len(obj.data.materials) - 1
    mod = obj.modifiers.new(name="InkOutline", type="SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = idx
    mod.use_rim = False
    return mod


def setup_stylized_world(
    scene,
    sky_top=(0.12, 0.25, 0.62, 1.0),
    sky_horizon=(0.52, 0.68, 0.92, 1.0),
    strength: float = 1.0,
):
    world = bpy.data.worlds.new("StylizedWorld")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = sky_horizon
    ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[1].color = sky_top
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    return world
