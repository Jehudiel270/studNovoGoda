<script setup lang="ts">
import { midnightIn, type NewYearSettings } from '~~/shared/new-year'
const props = defineProps<{ cfg: NewYearSettings, photos: string[], name: string, year: number, code: string, language: string, show: boolean }>()
const emit = defineEmits<{ burst: [x: number, y: number], chime: [freq: number], pick: [] }>()
const lines = (text: string) => text.split('\n').map(l => l.trim()).filter(Boolean)
const tab = ref('')
const tools = computed(() => ([
  ['retro', '📖', lines(props.cfg.retro).length], ['guestbook', '📔', props.cfg.guestbook], ['cities', '🌍', props.cfg.cities],
  ['fortune', '🥠', props.cfg.fortune], ['wheel', '🎡', props.cfg.wheelOn], ['lantern', '🏮', props.cfg.lantern],
  ['painter', '🖌️', props.cfg.painter], ['music', '🎹', props.cfg.music], ['booth', '🤳', props.cfg.booth],
  ['boxes', '🎁', props.cfg.boxes], ['toast', '🥂', props.cfg.toast]
] as const).filter(t => t[2]))
const fortune = ref(''), turn = ref(0), picked = ref(''), wish = ref(''), flying = ref(''), opened = ref<number[]>([]), clink = ref(0)
const random = (list: string[]) => list[Math.floor(Math.random() * list.length)] ?? ''
function spin() {
  const list = lines(props.cfg.wheel), i = Math.floor(Math.random() * list.length)
  if (!list.length) {
    picked.value = 'Aucune résolution n’a été configurée.'
    return
  }
  turn.value += 1440 + Math.floor(Math.random() * 360); picked.value = ''
  setTimeout(() => { picked.value = list[i] ?? ''; emit('chime', 990) }, 2000)
}
const zones = ['Pacific/Auckland', 'Asia/Tokyo', 'Asia/Kolkata', 'Europe/Moscow', 'Europe/Berlin', 'Africa/Porto-Novo', 'America/Sao_Paulo', 'America/New_York', 'America/Los_Angeles']
const now = ref(Date.now())
const clock = setInterval(() => { now.value = Date.now() }, 1000)
onBeforeUnmount(() => clearInterval(clock))
const hours = (zone: string) => Math.ceil((midnightIn(props.cfg.date, zone) - now.value) / 36e5)
const hourText = (n: number) => new Intl.NumberFormat(props.language, { style: 'unit', unit: 'hour' }).format(n)
function release() { flying.value = ''; nextTick(() => { flying.value = wish.value || '✨'; wish.value = '' }) }
function toast() { clink.value++; emit('chime', 1568); setTimeout(() => emit('chime', 2093), 120) }
function booth(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const img = new Image()
  img.onload = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d')!, side = Math.min(img.width, img.height)
    c.width = c.height = 1080
    x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 1080, 1080)
    x.strokeStyle = '#f2c96d'; x.lineWidth = 40; x.strokeRect(20, 20, 1040, 1040)
    x.fillStyle = '#0b1e3fcc'; x.fillRect(40, 880, 1000, 160)
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 80px sans-serif'; x.fillText(`🎆 ${props.name} ${props.year}`, 540, 990, 960)
    Object.assign(document.createElement('a'), { href: c.toDataURL('image/jpeg', 0.9), download: `${props.year}.jpg` }).click()
    URL.revokeObjectURL(img.src)
  }
  img.src = URL.createObjectURL(file)
}
const entries = ref<{ id: string, author: string, message: string }[]>([])
const note = reactive({ author: '', message: '' }), status = ref('')
const url = `/api/public/sites/${props.code}/guestbook`
async function open(id: string) {
  tab.value = tab.value === id ? '' : id; status.value = ''
  if (tab.value === 'guestbook') {
    try {
      entries.value = await $fetch(url)
    } catch (error) {
      console.error('Impossible de charger le livre d’or public.', error)
      status.value = 'Le livre d’or n’a pas pu être chargé. Réessayez plus tard.'
    }
  }
}
async function sign() {
  status.value = ''
  try {
    await $fetch(url, { method: 'POST', body: note })
    note.message = ''
    status.value = 'Message envoyé pour modération.'
  } catch (error) {
    console.error('Impossible d’envoyer le message au livre d’or.', error)
    status.value = 'Le message n’a pas pu être envoyé. Réessayez plus tard.'
  }
}
</script>

<template>
  <div v-if="cfg.aurora" class="aurora" aria-hidden="true" />
  <nav v-show="show" class="dock" aria-label="✨" @click="emit('pick')"><slot /><button v-for="t in tools" :key="t[0]" :aria-label="t[0]" :aria-pressed="tab === t[0]" @click="open(t[0])">{{ t[1] }}</button></nav>
  <section v-if="tab" class="panel" dir="auto">
    <button aria-label="✕" @click="tab = ''">✕</button>
    <ol v-if="tab === 'retro'"><li v-for="(l, i) in lines(cfg.retro)" :key="i"><img v-if="photos[i]" :src="photos[i]" alt=""><span>{{ l }}</span></li></ol>
    <template v-else-if="tab === 'guestbook'">
      <blockquote v-for="e in entries" :key="e.id">{{ e.message }} <cite>{{ e.author }}</cite></blockquote>
      <input v-model="note.author" maxlength="60" placeholder="👤" aria-label="👤">
      <textarea v-model="note.message" maxlength="400" placeholder="✍️" aria-label="✍️" />
      <button :disabled="!note.author.trim() || !note.message.trim()" @click="sign">✓</button>
      <p role="status">{{ status }}</p>
    </template>
    <ul v-else-if="tab === 'cities'"><li v-for="z in zones" :key="z">{{ z.split('/')[1]!.replace('_', ' ') }} : {{ hours(z) <= 0 ? '🎆' : hourText(hours(z)) }}</li></ul>
    <template v-else-if="tab === 'fortune'"><button class="big" @click="fortune = random(lines(cfg.fortunes)); emit('chime', 880)">🥠</button><p>{{ fortune }}</p></template>
    <template v-else-if="tab === 'wheel'"><button class="big wheel" :style="{ transform: `rotate(${turn}deg)` }" @click="spin">🎡</button><p role="status">{{ picked }}</p></template>
    <template v-else-if="tab === 'lantern'"><input v-model="wish" maxlength="80" placeholder="🌠" aria-label="🌠"><button @click="release">🏮</button><p v-if="flying" class="lantern">🏮<br>{{ flying }}</p></template>
    <button v-else-if="tab === 'painter'" class="sky" aria-label="🎆" @pointerdown="emit('burst', $event.clientX, $event.clientY)">👆 🎆</button>
    <div v-else-if="tab === 'music'" class="row"><button v-for="(f, i) in [523, 587, 659, 698, 784, 880, 988, 1047]" :key="f" @click="emit('chime', f)">🔔{{ i + 1 }}</button></div>
    <input v-else-if="tab === 'booth'" type="file" accept="image/*" capture="user" aria-label="🤳" @change="booth">
    <div v-else-if="tab === 'boxes'" class="row"><button v-for="i in 9" :key="i" class="box" @click="opened.push(i); emit('chime', 500 + i * 60)"><template v-if="opened.includes(i)"><img v-if="photos[i - 1]" :src="photos[i - 1]" alt=""><span v-else>{{ lines(cfg.fortunes)[i % lines(cfg.fortunes).length] ?? '✨' }}</span></template><template v-else>🎁</template></button></div>
    <button v-else :key="clink" class="big clink" @click="toast">🥂</button>
  </section>
</template>

<style scoped>
.aurora { position: fixed; inset: 0 0 60% 0; pointer-events: none; z-index: 39;  opacity: .35; background: linear-gradient(100deg, transparent, #3ef0b0, #6c7bff, transparent); filter: blur(50px); animation: drift 9s ease-in-out infinite alternate; }
.dock { position: fixed; bottom: 4.6rem; left: .6rem; width: min(92vw, 19rem); max-height: 60vh; overflow: auto; display: grid; grid-template-columns: repeat(5, 1fr); gap: .4rem; padding: .6rem; border-radius: 1rem; background: #0b1e3ff5; z-index: 71; }
.dock button, .dock :slotted(button), .row button { min-width: 2.8rem; min-height: 2.8rem; border-radius: 50%; background: #1b3566; color: #fff; }
.panel { position: fixed; inset: 12vh 4rem 12vh .5rem; max-width: 30rem; margin: auto; overflow: auto; z-index: 72; display: flex; flex-direction: column; align-items: center; gap: .7rem; padding: 1rem; border-radius: 1.2rem; background: #0b1e3ff5; color: #fff; }
.panel input, .panel textarea { width: 100%; background: #fff; color: #0b1e3f; padding: .6rem; border-radius: .6rem; }
ol li { display: flex; gap: .7rem; align-items: center; margin-bottom: .7rem; border-inline-start: 3px solid #f2c96d; padding-inline-start: .7rem; }
ol img, .box img { width: 4rem; height: 4rem; object-fit: cover; border-radius: .5rem; }
.big { font-size: 5rem; }
.wheel { transition: transform 2s cubic-bezier(.1, .7, .1, 1); }
.row { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: center; }
.row .box { width: 4.5rem; height: 4.5rem; border-radius: .6rem; }
.sky { flex: 1; width: 100%; border: 1px dashed #f2c96d; border-radius: 1rem; }
.lantern { text-align: center; animation: rise 6s ease-in forwards; }
.clink { animation: clink .5s; }
@keyframes drift { to { transform: translateX(15%) skewX(-12deg); } }
@keyframes rise { to { transform: translateY(-60vh) scale(.5); opacity: 0; } }
@keyframes clink { 40% { transform: rotate(-18deg) scale(1.2); } 70% { transform: rotate(12deg); } }
@media (prefers-reduced-motion: reduce) { .aurora, .lantern, .clink { animation: none; } }
</style>
