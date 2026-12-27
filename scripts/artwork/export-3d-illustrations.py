import sys
from pathlib import Path

import bpy


arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
source_dir = Path(arguments[0]) if arguments else Path(r"D:\art\studio-de-voeux\collection-3d")
export_dir = Path(arguments[1]) if len(arguments) > 1 else Path(__file__).resolve().parents[2] / "public" / "illustrations" / "3d-models"
source_files = sorted(source_dir.glob("*.blend"))

if len(source_files) != 25:
    raise RuntimeError(f"Expected 25 Blender scenes in {source_dir}, found {len(source_files)}.")

export_dir.mkdir(parents=True, exist_ok=True)

for index, source_file in enumerate(source_files, start=1):
    bpy.ops.wm.open_mainfile(filepath=str(source_file))
    mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not mesh_objects:
        raise RuntimeError(f"No mesh objects found in {source_file.name}.")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in mesh_objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objects[0]

    output_path = export_dir / f"{source_file.stem}.glb"
    result = bpy.ops.export_scene.gltf(
        filepath=str(output_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    if "FINISHED" not in result or not output_path.is_file() or output_path.stat().st_size == 0:
        raise RuntimeError(f"Blender failed to export {source_file.name} as GLB.")

    print(f"Exported {index:02d}/25: {output_path.name}")

print(f"Exported {len(source_files)} interactive 3D models to {export_dir}")
