import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def paths_from_args():
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    project_root = Path(__file__).resolve().parents[2]
    source_dir = Path(args[0]) if args else Path(r"D:\art\studio-de-voeux")
    export_dir = Path(args[1]) if len(args) > 1 else project_root / "public" / "illustrations"
    return source_dir, export_dir


def make_material(name, color, metallic=0.0, roughness=0.4, emission=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    if emission:
        shader.inputs["Emission Color"].default_value = (*color, 1.0)
        shader.inputs["Emission Strength"].default_value = emission
    return material


def add_mesh(name, vertices, faces, material, location=(0, 0, 0), smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.location = location
    if smooth:
        for polygon in mesh.polygons:
            polygon.use_smooth = True
    return obj


def add_cube(name, location, dimensions, material, bevel=0.0):
    half_x, half_y, half_z = (dimension / 2 for dimension in dimensions)
    vertices = [
        (-half_x, -half_y, -half_z), (half_x, -half_y, -half_z),
        (half_x, half_y, -half_z), (-half_x, half_y, -half_z),
        (-half_x, -half_y, half_z), (half_x, -half_y, half_z),
        (half_x, half_y, half_z), (-half_x, half_y, half_z),
    ]
    faces = [
        (0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
        (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7),
    ]
    obj = add_mesh(name, vertices, faces, material, location)
    if bevel:
        modifier = obj.modifiers.new("Soft rounded edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj


def add_sphere(name, location, radius, material, segments=24, rings=16):
    vertices = []
    faces = []
    for ring in range(rings + 1):
        latitude = math.pi * ring / rings
        for segment in range(segments):
            longitude = 2 * math.pi * segment / segments
            vertices.append((
                radius * math.sin(latitude) * math.cos(longitude),
                radius * math.sin(latitude) * math.sin(longitude),
                radius * math.cos(latitude),
            ))
    for ring in range(rings):
        for segment in range(segments):
            current = ring * segments + segment
            next_segment = ring * segments + (segment + 1) % segments
            faces.append((
                current, next_segment, next_segment + segments, current + segments,
            ))
    return add_mesh(name, vertices, faces, material, location, smooth=True)


def add_torus(name, location, major_radius, minor_radius, material, rotation=(0, 0, 0)):
    major_segments = 72
    minor_segments = 10
    vertices = []
    faces = []
    from mathutils import Euler

    rotation_matrix = Euler(rotation).to_matrix()
    for major in range(major_segments):
        u = 2 * math.pi * major / major_segments
        for minor in range(minor_segments):
            v = 2 * math.pi * minor / minor_segments
            point = Vector((
                (major_radius + minor_radius * math.cos(v)) * math.cos(u),
                (major_radius + minor_radius * math.cos(v)) * math.sin(u),
                minor_radius * math.sin(v),
            ))
            vertices.append(rotation_matrix @ point)
    for major in range(major_segments):
        for minor in range(minor_segments):
            a = major * minor_segments + minor
            b = major * minor_segments + (minor + 1) % minor_segments
            c = ((major + 1) % major_segments) * minor_segments + (minor + 1) % minor_segments
            d = ((major + 1) % major_segments) * minor_segments + minor
            faces.append((a, b, c, d))
    return add_mesh(name, vertices, faces, material, location, smooth=True)


def add_area_light(name, location, color, power, size):
    light = bpy.data.lights.new(name, "AREA")
    light.energy = power
    light.color = color
    light.shape = "DISK"
    light.size = size
    obj = bpy.data.objects.new(name, light)
    collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0.45)) - obj.location).to_track_quat("-Z", "Y").to_euler()


source_dir, export_dir = paths_from_args()
source_dir.mkdir(parents=True, exist_ok=True)
export_dir.mkdir(parents=True, exist_ok=True)
blend_path = source_dir / "galaxy-gift.blend"
render_path = export_dir / "galaxy-gift.png"

for existing in list(bpy.data.objects):
    bpy.data.objects.remove(existing, do_unlink=True)

scene = bpy.context.scene
collection = bpy.data.collections.new("Celestial gift illustration")
scene.collection.children.link(collection)

rose = make_material("Rose enamel", (0.72, 0.19, 0.34), metallic=0.22, roughness=0.25)
rose_light = make_material("Blush ribbon", (1.0, 0.57, 0.53), metallic=0.18, roughness=0.24)
gold = make_material("Starlight gold", (1.0, 0.62, 0.2), metallic=0.72, roughness=0.21)
cream = make_material("Warm porcelain", (1.0, 0.84, 0.57), metallic=0.28, roughness=0.2)
violet = make_material("Moonstone", (0.4, 0.33, 0.82), metallic=0.35, roughness=0.24)
star_glow = make_material("Star glow", (1.0, 0.76, 0.35), roughness=0.3, emission=1.3)

add_cube("Gift box", (0, 0, 0.34), (1.42, 1.12, 1.28), rose, bevel=0.12)
add_cube("Gift lid", (0, 0, 1.05), (1.62, 1.3, 0.23), gold, bevel=0.07)
add_cube("Front ribbon", (0, -0.57, 0.34), (0.25, 0.035, 1.26), rose_light, bevel=0.035)
add_cube("Top ribbon", (0, 0, 1.19), (0.25, 1.34, 0.045), rose_light, bevel=0.025)
add_cube("Front ribbon cross", (0, -0.585, 0.35), (1.4, 0.035, 0.18), cream, bevel=0.025)

add_torus("Left bow", (-0.22, 0, 1.42), 0.24, 0.075, rose_light, (0.24, 0.55, 0.45))
add_torus("Right bow", (0.22, 0, 1.42), 0.24, 0.075, rose_light, (-0.24, -0.55, -0.45))
add_sphere("Bow knot", (0, -0.015, 1.43), 0.13, gold, segments=20, rings=12)

add_torus("Orbit of wishes", (0, 0, 0.45), 1.35, 0.018, gold, (math.radians(62), math.radians(-16), math.radians(-12)))
add_sphere("Little moon", (1.08, 0.13, 1.3), 0.23, violet)
add_torus("Moon halo", (1.08, 0.13, 1.3), 0.34, 0.025, cream, (math.radians(64), 0, math.radians(20)))
for name, position, radius in (
    ("North star", (-1.12, -0.12, 1.68), 0.095),
    ("Rising spark", (0.93, -0.3, 2.0), 0.07),
    ("Falling spark", (-0.9, 0.05, -0.15), 0.06),
    ("Distant spark", (0.15, 0.8, 2.08), 0.055),
):
    add_sphere(name, position, radius, star_glow, segments=16, rings=10)

add_area_light("Softbox warm", (3.5, -4.5, 5.5), (1.0, 0.75, 0.57), 720, 4.0)
add_area_light("Softbox lilac", (-4.0, -1.5, 3.0), (0.54, 0.56, 1.0), 520, 3.5)
add_area_light("Rim light", (0.0, 3.0, 4.5), (1.0, 0.37, 0.54), 850, 3.0)

camera_data = bpy.data.cameras.new("Illustration camera")
camera = bpy.data.objects.new("Illustration camera", camera_data)
collection.objects.link(camera)
camera.location = (3.2, -6.3, 3.35)
target = Vector((0, 0, 0.62))
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
camera_data.type = "ORTHO"
camera_data.ortho_scale = 4.35
scene.camera = camera

scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples = 96
scene.render.resolution_x = 768
scene.render.resolution_y = 768
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.film_transparent = True
scene.render.filepath = str(render_path)
scene.world.color = (0.025, 0.018, 0.07)
scene.view_settings.look = "AgX - Medium High Contrast"

bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
bpy.ops.render.render(write_still=True)
print(f"Created Blender source: {blend_path}")
print(f"Rendered public illustration: {render_path}")
