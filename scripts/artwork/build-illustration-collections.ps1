param(
  [string]$AsepritePath = 'D:\art\Aseprite\aseprite.exe',
  [string]$BlenderPath = 'D:\dev\tools\blender-4.5.9-windows-x64\blender.exe',
  [string]$ArtworkRoot = 'D:\art\studio-de-voeux'
)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$pixelSource = Join-Path $ArtworkRoot 'collection-2d'
$modelSource = Join-Path $ArtworkRoot 'collection-3d'
$pixelExport = Join-Path $projectRoot 'public\illustrations\2d'
$modelExport = Join-Path $projectRoot 'public\illustrations\3d'
$interactiveModelExport = Join-Path $modelExport '3d-models'
$pixelScript = Join-Path $PSScriptRoot 'generate-25-pixel-illustrations.lua'
$modelScript = Join-Path $PSScriptRoot 'generate-25-blender-illustrations.py'
$modelExportScript = Join-Path $PSScriptRoot 'export-3d-illustrations.py'

foreach ($tool in @($AsepritePath, $BlenderPath)) {
  if (-not (Test-Path $tool)) {
    throw "Required illustration program was not found: $tool"
  }
}

New-Item -ItemType Directory -Force -Path $pixelSource, $modelSource, $pixelExport, $modelExport, $interactiveModelExport | Out-Null
$env:STUDIO_ARTWORK_ROOT = $ArtworkRoot

& $AsepritePath --batch --script $pixelScript
if ($LASTEXITCODE -ne 0) {
  throw "Aseprite failed to create the editable pixel-art sources (exit $LASTEXITCODE)."
}

$pixelSources = @()
for ($attempt = 0; $attempt -lt 20; $attempt++) {
  $pixelSources = @(Get-ChildItem -Path $pixelSource -File | Where-Object { $_.Extension -eq '.aseprite' })
  if ($pixelSources.Count -eq 25) { break }
  Start-Sleep -Milliseconds 500
}
if ($pixelSources.Count -ne 25) {
  throw "Expected 25 Aseprite sources, found $($pixelSources.Count)."
}

foreach ($source in $pixelSources) {
  $pngPath = Join-Path $pixelExport ($source.BaseName + '.png')
  & $AsepritePath --batch $source.FullName --scale 4 --save-as $pngPath
  if ($LASTEXITCODE -ne 0) {
    throw "Aseprite failed to export $($source.Name) (exit $LASTEXITCODE)."
  }
}

& $BlenderPath --background --python $modelScript -- $modelSource $modelExport
if ($LASTEXITCODE -ne 0) {
  throw "Blender failed to render the 3D illustrations (exit $LASTEXITCODE)."
}

& $BlenderPath --background --python $modelExportScript -- $modelSource $interactiveModelExport
if ($LASTEXITCODE -ne 0) {
  throw "Blender failed to export the interactive 3D models (exit $LASTEXITCODE)."
}

$pixelCount = @(Get-ChildItem -Path $pixelExport -Filter '*.png' -File).Count
$modelCount = @(Get-ChildItem -Path $modelExport -Filter '*.png' -File).Count
$interactiveModelCount = @(Get-ChildItem -Path $interactiveModelExport -Filter '*.glb' -File).Count
if ($pixelCount -lt 25 -or $modelCount -lt 25 -or $interactiveModelCount -lt 25) {
  throw "Collection validation failed: found $pixelCount 2D PNGs, $modelCount 3D PNGs, and $interactiveModelCount interactive 3D models."
}

Write-Output "Illustration collections ready: $pixelCount 2D PNGs, $modelCount 3D previews, and $interactiveModelCount interactive 3D models."
