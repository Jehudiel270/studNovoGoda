<script setup lang="ts">
import * as THREE from 'three'
const props = defineProps<{ photos: string[], gifts: number, speed: number, ghost: number[], color: string }>()
const emit = defineEmits<{ done: [times: number[]], hit: [] }>()
const host = ref<HTMLCanvasElement>()
const left = ref(props.gifts), rival = ref(0), times = ref<number[]>([]), memory = ref(''), failed = ref(false)
let drop = () => {}, steer = (_: number) => {}, stop = () => {}

onMounted(async () => {
  await nextTick() // composant .client : le canvas n’existe qu’au tour suivant
  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ canvas: host.value!, antialias: true }) } catch { failed.value = true; return }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(360, 480, false)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 0.75, 0.1, 70)
  scene.background = new THREE.Color(0x0b1e3f); scene.fog = new THREE.Fog(0x0b1e3f, 16, 45)
  cam.position.set(0, 9.5, 5.5); cam.lookAt(0, 1, -4)
  const moon = new THREE.DirectionalLight(0xfff2cc, 1.5); moon.position.set(-4, 8, 3)
  scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x101830, 1.6), moon)
  const mesh = (g: THREE.BufferGeometry, color: THREE.ColorRepresentation, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color })); m.position.set(x, y, z); parent.add(m); return m
  }
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
  mesh(box(30, 0.1, 80), 0xbfd4ee, 0, -0.1, -25)
  const sleigh = new THREE.Group(); scene.add(sleigh); sleigh.position.y = 4
  mesh(box(0.9, 0.4, 1.2), props.color, 0, 0, 0, sleigh)
  for (const x of [-0.4, 0.4]) mesh(box(0.08, 0.08, 1.6), 0xf2c96d, x, -0.35, 0, sleigh)
  mesh(new THREE.SphereGeometry(0.35, 16, 12), 0x12544a, 0, 0.35, 0.3, sleigh)
  mesh(box(0.35, 0.4, 0.7), 0x8b5a2b, 0, 0, -1.5, sleigh); mesh(box(0.25, 0.3, 0.3), 0x8b5a2b, 0, 0.35, -1.9, sleigh)
  mesh(new THREE.SphereGeometry(0.09), 0xff2a2a, 0, 0.35, -2.1, sleigh)
  const ghost = sleigh.clone(); ghost.visible = props.ghost.length > 0
  ghost.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.3 }) })
  scene.add(ghost)
  const houses = Array.from({ length: 8 }, (_, i) => {
    const g = new THREE.Group(); g.position.set((Math.random() - 0.5) * 7, 0, -8 - i * 6); scene.add(g)
    mesh(box(1.8, 1.2, 1.6), [0x8d3b4a, 0x12544a, 0x3b4f8d][i % 3]!, 0, 0.6, 0, g)
    mesh(new THREE.ConeGeometry(1.5, 0.9, 4), 0xf7fbff, 0, 1.65, 0, g).rotation.y = Math.PI / 4
    mesh(box(0.45, 0.9, 0.45), 0xc8324a, 0.5, 1.9, 0, g)
    mesh(box(0.35, 0.4, 0.05), 0xffd86b, -0.4, 0.6, 0.82, g)
    return { g, done: false }
  })
  const ring = mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 32), 0xf2c96d, 0, 2.4, -4); ring.rotation.x = Math.PI / 2
  const flying: { m: THREE.Mesh, t: number, house?: (typeof houses)[number] }[] = []
  let target = 0, last = performance.now(), elapsed = 0, raf = 0
  steer = (x) => { target = x * 3.5 }
  drop = () => {
    if (!left.value) return
    left.value--
    const house = houses.find(h => !h.done && Math.hypot(h.g.position.x + 0.5 - sleigh.position.x, h.g.position.z + 4) < 1.4)
    if (house) house.done = true
    flying.push({ m: mesh(box(0.35, 0.35, 0.35), 0xf2c96d, sleigh.position.x, 4, 0), t: 0, house })
  }
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; elapsed += dt * 1000
    sleigh.position.x += (target - sleigh.position.x) * 0.12
    ring.position.x = sleigh.position.x
    ghost.position.set(Math.sin(elapsed / 900) * 3, 4.6, -1.5)
    rival.value = props.ghost.filter(t => t <= elapsed).length
    for (const h of houses) {
      h.g.position.z += dt * 6 * props.speed
      if (h.g.position.z > 6) { h.g.position.z -= 48; h.g.position.x = (Math.random() - 0.5) * 7; h.done = false }
    }
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]!
      f.t += dt / 0.35
      const to = f.house ? f.house.g.position.clone().add(new THREE.Vector3(0.5, 2.2, 0)) : new THREE.Vector3(f.m.position.x, 0, -4)
      f.m.position.lerp(to, Math.min(1, f.t)); f.m.rotation.y += dt * 8
      if (f.t >= 1) {
        scene.remove(f.m); flying.splice(i, 1)
        if (f.house) { times.value.push(Math.round(elapsed)); memory.value = props.photos[(times.value.length - 1) % props.photos.length] ?? ''; emit('hit') }
      }
    }
    renderer.render(scene, cam)
    if (!left.value && !flying.length) emit('done', times.value)
    else raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  stop = () => {
    cancelAnimationFrame(raf)
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose() } })
    renderer.dispose()
  }
})
onBeforeUnmount(() => stop())
const move = (e: PointerEvent) => { const r = host.value!.getBoundingClientRect(); steer((e.clientX - r.left) / r.width * 2 - 1) }
</script>

<template>
  <div style="position:relative;width:min(92vw,360px)">
    <p v-if="failed">🛷 ✕</p>
    <canvas ref="host" width="360" height="480" tabindex="0" aria-label="🛷 🎁" style="width:100%;touch-action:none;border-radius:1rem" @pointermove="move" @pointerdown="move($event); drop()" @keydown.space.prevent="drop()" @keydown.left="steer(-0.8)" @keydown.right="steer(0.8)" />
    <p style="position:absolute;top:.5rem;left:.7rem">🎁 {{ left }} ⭐ {{ times.length }} <span v-if="ghost.length">👻 {{ rival }}/{{ ghost.length }}</span></p>
    <img v-if="memory" :src="memory" alt="" style="position:absolute;top:.5rem;right:.5rem;width:4.5rem;height:4.5rem;object-fit:cover;border-radius:.6rem;border:2px solid #f2c96d">
  </div>
</template>
