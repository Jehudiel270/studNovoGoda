import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


MOTIFS = [
    "moonstone", "rose-heart", "floating-balloon", "sealed-letter", "berry-cake",
    "petal-bloom", "celestial-camera", "open-storybook", "comet-star", "glass-lantern",
    "paper-airplane", "ringed-world", "little-trophy", "starlight-key", "silver-leaf",
    "music-chime", "winter-snowflake", "ocean-shell", "puzzle-gem", "storybook-house",
    "firework-burst", "wish-candle", "sky-balloon", "sailing-boat", "flower-bouquet",
]

PALETTE = [
    (0.80, 0.24, 0.39), (0.93, 0.43, 0.32), (0.27, 0.58, 0.76), (0.89, 0.53, 0.27), (0.72, 0.35, 0.58),
    (0.36, 0.42, 0.78), (0.23, 0.62, 0.58), (0.59, 0.37, 0.25), (0.94, 0.68, 0.23), (0.32, 0.58, 0.41),
    (0.22, 0.51, 0.85), (0.47, 0.37, 0.78), (0.83, 0.58, 0.18), (0.52, 0.62, 0.31), (0.32, 0.68, 0.44),
    (0.68, 0.34, 0.68), (0.36, 0.63, 0.83), (0.76, 0.43, 0.31), (0.38, 0.49, 0.78), (0.66, 0.42, 0.26),
    (0.90, 0.39, 0.24), (0.86, 0.55, 0.24), (0.85, 0.28, 0.43), (0.22, 0.58, 0.72), (0.75, 0.34, 0.55),
]

source_dir = Path(r"D:\art\studio-de-voeux\collection-3d")
export_dir = Path(__file__).resolve().parents[2] / "public" / "illustrations" / "3d"
if "--" in sys.argv:
    args = sys.argv[sys.argv.index("--") + 1 :]
    if args:
        source_dir = Path(args[0])
    if len(args) > 1:
        export_dir = Path(args[1])
source_dir.mkdir(parents=True, exist_ok=True)
export_dir.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0


def material(name, color, metallic=0.12, roughness=0.3, emission=0.0):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1.0)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    if emission:
        shader.inputs["Emission Color"].default_value = (*color, 1.0)
        shader.inputs["Emission Strength"].default_value = emission
    return result


def assign(obj, surface):
    obj.data.materials.append(surface)
    return obj


def cube(name, location, dimensions, surface, bevel=0.07):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign(obj, surface)
    if bevel:
        modifier = obj.modifiers.new("Soft carved edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj


def sphere(name, location, scale, surface):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, surface)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def cylinder(name, location, radius, depth, surface, rotation=(0, 0, 0), vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    assign(obj, surface)
    modifier = obj.modifiers.new("Rounded rim", "BEVEL")
    modifier.width = min(radius * 0.12, depth * 0.12)
    modifier.segments = 3
    obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj


def cone(name, location, radius, depth, surface, rotation=(0, 0, 0), vertices=48):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=0.0, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    assign(obj, surface)
    modifier = obj.modifiers.new("Soft tip", "BEVEL")
    modifier.width = min(radius * 0.06, depth * 0.04)
    modifier.segments = 3
    return obj


def torus(name, location, major_radius, minor_radius, surface, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64,
        minor_segments=12,
        major_radius=major_radius,
        minor_radius=minor_radius,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    assign(obj, surface)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def rod(name, start, end, thickness, surface):
    start_vec = Vector(start)
    end_vec = Vector(end)
    direction = end_vec - start_vec
    obj = cube(name, (start_vec + end_vec) / 2, (thickness, thickness, direction.length), surface, thickness * 0.22)
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    return obj


def extruded(name, points, depth, surface, center_y=0.0):
    count = len(points)
    vertices = [(x, center_y - depth / 2, z) for x, z in points]
    vertices += [(x, center_y + depth / 2, z) for x, z in points]
    faces = [tuple(range(count)), tuple(reversed(range(count, count * 2)))]
    for index in range(count):
        next_index = (index + 1) % count
        faces.append((index, next_index, next_index + count, index + count))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(surface)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    modifier = obj.modifiers.new("Polished silhouette", "BEVEL")
    modifier.width = min(depth * 0.18, 0.05)
    modifier.segments = 3
    obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj


def star_points(cx, cz, outer, inner, points=5):
    result = []
    for index in range(points * 2):
        angle = math.pi / 2 + index * math.pi / points
        radius = outer if index % 2 == 0 else inner
        result.append((cx + math.cos(angle) * radius, cz + math.sin(angle) * radius))
    return result


def setup_camera(scene):
    camera_data = bpy.data.cameras.new("Illustration camera")
    camera = bpy.data.objects.new("Illustration camera", camera_data)
    bpy.context.collection.objects.link(camera)
    camera.location = (3.4, -7.2, 3.9)
    target = Vector((0, 0, 1.0))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 4.35
    scene.camera = camera


def add_light(name, location, color, power, size):
    light_data = bpy.data.lights.new(name, "AREA")
    light_data.energy = power
    light_data.color = color
    light_data.shape = "DISK"
    light_data.size = size
    obj = bpy.data.objects.new(name, light_data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0.9)) - obj.location).to_track_quat("-Z", "Y").to_euler()


def build_motif(index, main, accent, gold, cream):
    dark = material(f"{index:02d} shadow enamel", (0.12, 0.09, 0.17), metallic=0.18)
    if index == 0:
        sphere("Moonstone", (0, 0, 1.15), (0.76, 0.48, 0.86), main)
        torus("Lunar halo", (0, 0.03, 1.15), 0.98, 0.035, gold, (math.radians(62), 0, math.radians(-18)))
        sphere("Orbiting pearl", (0.95, 0.02, 1.75), (0.2, 0.2, 0.2), accent)
        for x, z in [(-1.08, 1.88), (0.9, 0.54), (-0.82, 0.42)]:
            extruded("Tiny star", star_points(x, z, 0.15, 0.065), 0.12, cream, -0.1)
    elif index == 1:
        points = [(-0.78, 1.25), (-0.85, 1.55), (-0.62, 1.78), (-0.34, 1.79), (0, 1.52), (0.34, 1.79), (0.62, 1.78), (0.85, 1.55), (0.78, 1.25), (0, 0.55)]
        extruded("Sculpted heart", points, 0.42, main)
        sphere("Heart glint", (-0.36, -0.26, 1.57), (0.11, 0.055, 0.12), cream)
        torus("Heart halo", (0, 0.14, 1.15), 1.15, 0.025, gold, (math.radians(72), 0, 0))
    elif index == 2:
        sphere("Floating balloon", (0, 0, 1.55), (0.68, 0.56, 0.84), main)
        sphere("Balloon highlight", (-0.25, -0.51, 1.8), (0.12, 0.04, 0.25), cream)
        cone("Balloon knot", (0, 0, 0.73), 0.16, 0.28, accent, (math.pi, 0, 0))
        rod("Balloon string", (0, 0.02, 0.6), (0.15, 0.02, 0.08), 0.035, gold)
        cube("String curl", (0.22, 0.02, 0.08), (0.42, 0.05, 0.035), gold)
    elif index == 3:
        cube("Letter body", (0, 0, 1.0), (1.7, 0.26, 1.1), cream, 0.08)
        extruded("Envelope flap", [(-0.82, 1.48), (0, 0.86), (0.82, 1.48)], 0.14, main, -0.19)
        torus("Wax seal", (0, -0.3, 1.04), 0.18, 0.055, gold, (math.pi / 2, 0, 0))
        sphere("Seal center", (0, -0.34, 1.04), (0.105, 0.04, 0.105), accent)
    elif index == 4:
        cylinder("Cake base", (0, 0, 0.68), 0.92, 0.48, cream)
        cylinder("Berry filling", (0, 0, 0.99), 0.86, 0.18, accent)
        cylinder("Iced cake", (0, 0, 1.28), 0.78, 0.48, main)
        cylinder("Icing crown", (0, 0, 1.54), 0.81, 0.12, cream)
        for x in [-0.42, 0, 0.42]:
            cylinder("Birthday candle", (x, 0, 1.89), 0.055, 0.55, gold, vertices=24)
            sphere("Candle flame", (x, 0, 2.22), (0.09, 0.09, 0.16), accent)
    elif index == 5:
        sphere("Flower center", (0, 0, 1.35), (0.31, 0.28, 0.31), gold)
        for x, z in [(-0.43, 1.35), (0.43, 1.35), (0, 1.8), (0, 0.9), (-0.32, 1.04), (0.32, 1.04)]:
            sphere("Velvet petal", (x, 0.01, z), (0.34, 0.27, 0.43), main)
        rod("Flower stem", (0, 0.08, 0.55), (0, 0.08, 1.03), 0.07, accent)
        sphere("Leaf", (-0.33, 0.03, 0.72), (0.35, 0.12, 0.16), accent)
    elif index == 6:
        cube("Camera body", (0, 0, 1.03), (1.65, 0.58, 1.08), main, 0.15)
        cube("Viewfinder", (-0.38, -0.02, 1.62), (0.6, 0.48, 0.21), accent, 0.06)
        cylinder("Lens barrel", (0.18, -0.43, 1.06), 0.42, 0.34, gold, (math.pi / 2, 0, 0))
        cylinder("Glass lens", (0.18, -0.63, 1.06), 0.29, 0.09, accent, (math.pi / 2, 0, 0))
        sphere("Lens sparkle", (0.08, -0.69, 1.17), (0.065, 0.025, 0.08), cream)
        cylinder("Shutter", (-0.52, -0.2, 1.45), 0.085, 0.08, cream)
    elif index == 7:
        cube("Book cover", (0, 0.05, 1.02), (1.55, 0.35, 1.72), main, 0.08)
        cube("Open pages", (0, -0.19, 1.06), (1.44, 0.16, 1.52), cream, 0.04)
        cube("Left page", (-0.35, -0.31, 1.06), (0.68, 0.045, 1.37), cream, 0.02)
        cube("Right page", (0.35, -0.31, 1.06), (0.68, 0.045, 1.37), cream, 0.02)
        rod("Center binding", (0, -0.37, 0.39), (0, -0.37, 1.7), 0.035, gold)
        for z in [0.78, 1.04, 1.3]:
            cube("Printed line", (-0.35, -0.36, z), (0.36, 0.018, 0.025), accent, 0.01)
            cube("Printed line", (0.36, -0.36, z + 0.1), (0.34, 0.018, 0.025), main, 0.01)
    elif index == 8:
        extruded("Comet star", star_points(0, 1.24, 1.08, 0.48), 0.34, gold)
        sphere("Star jewel", (0, -0.23, 1.25), (0.26, 0.1, 0.26), cream)
        rod("Comet tail", (-0.52, 0.03, 0.55), (-1.08, 0.03, 0.08), 0.09, accent)
        rod("Comet trail", (-0.26, 0.1, 0.42), (-0.74, 0.1, 0.02), 0.045, main)
    elif index == 9:
        cube("Lantern glass", (0, 0, 1.05), (1.0, 0.76, 1.15), cream, 0.11)
        for x in [-0.55, 0.55]:
            cube("Lantern frame", (x, -0.02, 1.05), (0.1, 0.86, 1.38), main, 0.035)
        cylinder("Lantern roof", (0, 0, 1.78), 0.72, 0.22, gold)
        cylinder("Lantern base", (0, 0, 0.32), 0.62, 0.18, gold)
        torus("Lantern handle", (0, 0.02, 2.05), 0.28, 0.055, accent, (math.pi / 2, 0, 0))
        sphere("Lantern glow", (0, -0.42, 1.04), (0.25, 0.08, 0.4), accent)
    elif index == 10:
        extruded("Paper airplane", [(-1.05, 1.08), (1.12, 1.68), (0.16, 0.8), (-0.02, 1.18)], 0.2, cream, -0.08)
        extruded("Folded wing", [(-0.02, 1.18), (0.16, 0.8), (0.48, 1.3)], 0.08, accent, -0.2)
        torus("Flight loop", (-0.65, 0.18, 0.56), 0.22, 0.025, gold, (math.pi / 2, 0, 0))
        sphere("Wish spark", (0.83, 0.03, 1.9), (0.12, 0.12, 0.12), gold)
    elif index == 11:
        sphere("Blue world", (0, 0, 1.08), (0.7, 0.63, 0.72), main)
        torus("Planet rings", (0, 0, 1.08), 1.12, 0.075, gold, (math.radians(66), 0, math.radians(-13)))
        sphere("Cloud island", (-0.25, -0.56, 1.35), (0.25, 0.055, 0.12), cream)
        sphere("Cloud island", (0.28, -0.54, 0.92), (0.3, 0.055, 0.09), accent)
        sphere("Orbiting moon", (1.03, 0.1, 1.8), (0.17, 0.17, 0.17), cream)
    elif index == 12:
        cylinder("Trophy cup", (0, 0, 1.46), 0.57, 0.88, gold)
        cylinder("Cup interior", (0, -0.02, 1.56), 0.43, 0.64, main)
        cylinder("Trophy stem", (0, 0, 0.86), 0.14, 0.38, gold)
        cylinder("Trophy foot", (0, 0, 0.57), 0.49, 0.17, accent)
        for x in [-0.68, 0.68]:
            torus("Cup handle", (x, 0, 1.58), 0.29, 0.075, gold, (math.pi / 2, 0, 0))
        extruded("Cup star", star_points(0, 1.43, 0.23, 0.1), 0.08, cream, -0.51)
    elif index == 13:
        torus("Key bow", (-0.62, 0, 1.34), 0.42, 0.12, gold, (math.pi / 2, 0, 0))
        sphere("Key jewel", (-0.62, -0.13, 1.34), (0.22, 0.08, 0.22), main)
        cube("Key shaft", (0.22, 0, 1.34), (1.42, 0.2, 0.22), gold, 0.05)
        cube("First tooth", (0.67, 0, 1.09), (0.22, 0.2, 0.43), accent, 0.04)
        cube("Second tooth", (0.99, 0, 1.18), (0.2, 0.2, 0.28), accent, 0.04)
        sphere("Key glint", (0.18, -0.13, 1.39), (0.12, 0.04, 0.045), cream)
    elif index == 14:
        sphere("Silver leaf", (0, 0, 1.28), (0.72, 0.18, 0.39), main)
        sphere("Leaf tip", (0.51, 0, 1.58), (0.39, 0.15, 0.19), accent)
        rod("Leaf stem", (-0.76, -0.02, 0.56), (0.65, -0.02, 1.82), 0.055, gold)
        for z in [0.94, 1.17, 1.4, 1.62]:
            rod("Leaf vein", (-0.08, -0.05, z), (0.36, -0.05, z + 0.19), 0.025, cream)
    elif index == 15:
        sphere("Chime note", (-0.45, 0, 0.75), (0.25, 0.2, 0.2), main)
        sphere("Chime note", (0.36, 0, 0.61), (0.25, 0.2, 0.2), accent)
        rod("Note stem", (-0.23, 0, 0.78), (-0.23, 0, 1.87), 0.09, gold)
        rod("Note stem", (0.58, 0, 0.64), (0.58, 0, 1.53), 0.09, gold)
        cube("Music beam", (0.17, 0, 1.81), (0.81, 0.1, 0.12), cream, 0.04)
        torus("Sound ring", (0, 0.06, 1.82), 0.8, 0.025, gold, (math.radians(72), 0, 0))
    elif index == 16:
        for start, end in [
            ((0, 0, 0.38), (0, 0, 2.12)),
            ((-0.88, 0, 0.68), (0.88, 0, 1.82)),
            ((-0.88, 0, 1.82), (0.88, 0, 0.68)),
        ]:
            rod("Snowflake arm", start, end, 0.12, cream)
        for x, z in [(-0.88, 0.68), (0.88, 1.82), (-0.88, 1.82), (0.88, 0.68), (0, 0.38), (0, 2.12)]:
            sphere("Snowflake tip", (x, 0, z), (0.11, 0.12, 0.11), accent)
        sphere("Snowflake center", (0, -0.12, 1.25), (0.22, 0.12, 0.22), gold)
    elif index == 17:
        cone("Ocean shell", (0, 0, 1.02), 0.84, 1.42, main)
        for x in [-0.52, -0.26, 0, 0.26, 0.52]:
            rod("Shell ridge", (x * 0.65, -0.28, 0.42), (x, -0.3, 1.62 - abs(x) * 0.25), 0.045, cream)
        torus("Shell lip", (0, -0.22, 0.4), 0.58, 0.07, gold, (math.pi / 2, 0, 0))
        sphere("Pearl", (0, -0.53, 0.58), (0.18, 0.11, 0.18), accent)
    elif index == 18:
        cube("Puzzle block", (0, 0, 1.05), (1.55, 0.55, 1.45), main, 0.13)
        sphere("Puzzle tab", (0, -0.03, 1.86), (0.31, 0.31, 0.28), accent)
        sphere("Puzzle side", (0.79, -0.03, 1.1), (0.27, 0.31, 0.29), gold)
        torus("Puzzle imprint", (-0.37, -0.31, 0.84), 0.17, 0.035, cream, (math.pi / 2, 0, 0))
        cube("Puzzle seam", (0, -0.3, 1.05), (0.035, 0.04, 1.16), cream, 0.01)
    elif index == 19:
        cube("Storybook cottage", (0, 0, 0.9), (1.45, 0.9, 1.2), cream, 0.06)
        extruded("Cottage roof", [(-0.95, 1.45), (0, 2.22), (0.95, 1.45)], 1.05, main)
        cube("Front door", (0, -0.49, 0.72), (0.34, 0.08, 0.72), accent, 0.04)
        for x in [-0.47, 0.47]:
            cube("Cottage window", (x, -0.5, 1.02), (0.28, 0.07, 0.32), gold, 0.035)
        torus("Chimney smoke", (0.72, 0.05, 2.16), 0.17, 0.035, cream, (math.pi / 2, 0, 0))
    elif index == 20:
        sphere("Firework heart", (0, 0, 1.23), (0.2, 0.2, 0.2), cream)
        for end in [
            (-0.95, 0, 1.23), (0.95, 0, 1.23), (0, 0, 2.15), (0, 0, 0.34),
            (-0.7, 0, 0.56), (0.7, 0, 1.91), (-0.72, 0, 1.91), (0.72, 0, 0.55),
        ]:
            rod("Firework ray", (0, 0, 1.23), end, 0.075, gold)
            sphere("Firework bead", end, (0.12, 0.12, 0.12), accent)
        extruded("Firework spark", star_points(0.88, 0.44, 0.18, 0.075), 0.12, cream, -0.08)
    elif index == 21:
        cylinder("Wish candle", (0, 0, 0.98), 0.42, 1.45, main)
        cylinder("Wax rim", (0, 0, 1.71), 0.43, 0.12, cream)
        rod("Wick", (0, 0, 1.73), (0, 0, 1.92), 0.04, dark)
        sphere("Candle flame", (0, -0.02, 2.12), (0.16, 0.14, 0.31), accent)
        sphere("Flame heart", (0, -0.15, 2.09), (0.07, 0.05, 0.16), cream)
        torus("Candle dish", (0, 0, 0.22), 0.57, 0.07, gold)
    elif index == 22:
        sphere("Sky balloon", (0, 0, 1.65), (0.73, 0.62, 0.87), main)
        torus("Balloon collar", (0, 0, 0.93), 0.25, 0.07, gold)
        for x in [-0.27, 0.27]:
            rod("Basket cord", (x * 1.5, 0, 0.87), (x, 0, 0.32), 0.045, cream)
        cube("Woven basket", (0, 0, 0.16), (0.6, 0.52, 0.38), accent, 0.05)
        for x in [-0.22, 0, 0.22]:
            cube("Basket weave", (x, -0.28, 0.16), (0.035, 0.025, 0.3), gold, 0.01)
        sphere("Balloon glint", (-0.25, -0.59, 1.88), (0.12, 0.035, 0.23), cream)
    elif index == 23:
        extruded("Sailboat hull", [(-1.0, 0.7), (1.0, 0.7), (0.62, 0.28), (-0.62, 0.28)], 0.82, main)
        rod("Mast", (0, 0, 0.65), (0, 0, 2.14), 0.07, gold)
        extruded("Sail", [(-0.08, 0.84), (-0.08, 2.0), (-0.78, 0.84)], 0.12, cream, -0.12)
        extruded("Small sail", ([(0.08, 0.84), (0.08, 1.75), (0.65, 0.84)]), 0.12, accent, -0.08)
        torus("Wave", (0, 0.15, 0.2), 0.9, 0.035, gold, (math.radians(73), 0, 0))
    elif index == 24:
        cone("Bouquet wrap", (0, 0, 0.8), 0.73, 1.05, cream, (math.pi, 0, 0))
        for x, z in [(-0.48, 1.53), (0, 1.78), (0.5, 1.48), (-0.1, 1.27)]:
            rod("Bouquet stem", (x * 0.65, 0, 0.48), (x, 0, z - 0.18), 0.045, accent)
            sphere("Bouquet bloom", (x, 0, z), (0.27, 0.24, 0.27), main)
            sphere("Bloom center", (x, -0.23, z), (0.1, 0.06, 0.1), gold)
        torus("Bouquet ribbon", (0, -0.3, 0.74), 0.24, 0.055, accent, (math.pi / 2, 0, 0))
        sphere("Bouquet leaf", (-0.47, 0.02, 0.83), (0.3, 0.13, 0.13), accent)


def render_motif(index, name):
    scene = bpy.context.scene
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for old_material in list(bpy.data.materials):
        if old_material.users == 0:
            bpy.data.materials.remove(old_material)

    main_color = PALETTE[index]
    accent_color = PALETTE[(index + 7) % len(PALETTE)]
    main = material(f"{index + 1:02d} {name} enamel", main_color, metallic=0.18, roughness=0.27)
    accent = material(f"{index + 1:02d} {name} accent", accent_color, metallic=0.2, roughness=0.26)
    gold = material(f"{index + 1:02d} {name} gold", (0.96, 0.68, 0.29), metallic=0.74, roughness=0.22)
    cream = material(f"{index + 1:02d} {name} porcelain", (1.0, 0.86, 0.63), metallic=0.16, roughness=0.3)

    build_motif(index, main, accent, gold, cream)
    setup_camera(scene)
    add_light("Warm key light", (3.8, -4.8, 5.7), (1.0, 0.76, 0.56), 650, 4.0)
    add_light("Lilac fill light", (-4.0, -2.1, 3.0), (0.57, 0.64, 1.0), 480, 3.5)
    add_light("Rose rim light", (0.0, 3.0, 4.1), (1.0, 0.4, 0.55), 700, 3.0)

    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 36
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = True
    scene.render.filepath = str(export_dir / f"{name}.png")
    scene.world.color = (0.025, 0.018, 0.07)
    scene.view_settings.look = "AgX - Medium High Contrast"

    bpy.ops.wm.save_as_mainfile(filepath=str(source_dir / f"{name}.blend"))
    bpy.ops.render.render(write_still=True)
    print(f"Created {index + 1:02d}/25: {name}")


for motif_index, motif_name in enumerate(MOTIFS):
    render_motif(motif_index, motif_name)

print(f"Rendered {len(MOTIFS)} original 3D illustrations to {export_dir}")
