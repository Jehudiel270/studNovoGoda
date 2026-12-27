<script setup lang="ts">
import * as THREE from 'three'
const props = defineProps<{ name: string, photos: string[], color: string, flakes: number }>()
const host = ref<HTMLCanvasElement>()
const failed = ref(false)
let stop = () => {}
let energy = (_: number) => {}

onMounted(async () => {
  await nextTick() // composant .client : le canvas n’existe qu’au tour suivant
  const canvas = host.value!
  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { failed.value = true; return }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(340, 340, false)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.1, 50), world = new THREE.Group()
  cam.position.set(0, 0, 7.2)
  scene.add(new THREE.HemisphereLight(0xdfefff, 0x20304a, 2.5), world)
  const add = (g: THREE.BufferGeometry, m: THREE.Material, y = 0) => { const mesh = new THREE.Mesh(g, m); mesh.position.y = y; world.add(mesh) }
  const mat = (color: string | number, metalness = 0) => new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.4 })
  add(new THREE.CylinderGeometry(1.3, 1.6, 0.6, 48), mat(props.color, 0.6), -1.9)
  add(new THREE.CylinderGeometry(1.25, 1.25, 0.15, 48), mat(0xffffff), -1.5)
  for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry(0.75 - i * 0.18, 0.7, 24), mat(0x12544a), -1.1 + i * 0.4)
  add(new THREE.OctahedronGeometry(0.14), new THREE.MeshBasicMaterial({ color: 0xf2c96d }), 0.12)
  add(new THREE.SphereGeometry(1.85, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, depthWrite: false }))

  const text = document.createElement('canvas'); text.width = 512; text.height = 128
  const x = text.getContext('2d')!
  x.font = 'bold 80px serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = props.color; x.shadowBlur = 20
  x.fillText(props.name, 256, 90, 490)
  const sprite = (map: THREE.Texture, w: number, h: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map })); s.scale.set(w, h, 1); return s }
  const label = sprite(new THREE.CanvasTexture(text), 2.4, 0.6); label.position.y = 0.75; world.add(label)
  const loader = new THREE.TextureLoader()
  props.photos.slice(0, 6).forEach((url, i, all) => {
    const s = sprite(loader.load(url), 0.55, 0.55), a = i / all.length * Math.PI * 2
    s.position.set(Math.cos(a) * 1.2, -0.35, Math.sin(a) * 1.2); world.add(s)
  })

  const n = props.flakes, pos = new Float32Array(n * 3), vel = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * 2
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  world.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05 })))
  energy = (e) => { for (let i = 0; i < n * 3; i++) vel[i]! += (Math.random() - 0.5) * e }

  let raf = 0
  const frame = () => {
    for (let i = 0; i < n * 3; i += 3) {
      vel[i + 1]! -= 0.0005
      for (let k = 0; k < 3; k++) { vel[i + k]! *= 0.97; pos[i + k]! += vel[i + k]! }
      const d = Math.hypot(pos[i]!, pos[i + 1]!, pos[i + 2]!)
      if (d > 1.75) for (let k = 0; k < 3; k++) pos[i + k]! *= 1.75 / d
      if (pos[i + 1]! < -1.4) pos[i + 1] = -1.4
    }
    geo.attributes.position!.needsUpdate = true
    renderer.render(scene, cam)
    raf = requestAnimationFrame(frame)
  }
  energy(0.15); frame()
  let last = 0
  canvas.onpointermove = (e) => {
    if (!e.buttons) return
    const dx = last ? e.clientX - last : 0
    last = e.clientX; world.rotation.y += dx * 0.01; energy(Math.min(Math.abs(dx), 30) * 0.002)
  }
  canvas.onpointerup = () => { last = 0 }
  canvas.onpointerdown = () => energy(0.08)
  stop = () => {
    cancelAnimationFrame(raf)
    scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const list = [m.material].flat(); for (const item of list) { (item as THREE.SpriteMaterial | undefined)?.map?.dispose(); item?.dispose() } })
    renderer.dispose()
  }
})
onBeforeUnmount(() => stop())
</script>

<template>
  <p v-if="failed">❄️ {{ name }}</p>
  <canvas v-show="!failed" ref="host" width="340" height="340" style="width:min(92vw,340px);aspect-ratio:1;touch-action:none;cursor:grab" :aria-label="name" />
</template>
