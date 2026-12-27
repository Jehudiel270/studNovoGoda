export const newYearGreetings: Record<string, string> = {
  fr: 'Bonne année', en: 'Happy New Year', es: 'Feliz Año Nuevo', pt: 'Feliz Ano Novo', de: 'Frohes neues Jahr',
  it: 'Buon anno', nl: 'Gelukkig nieuwjaar', pl: 'Szczęśliwego Nowego Roku', ru: 'С Новым годом', uk: 'З Новим роком',
  tr: 'Mutlu yıllar', ar: 'سنة سعيدة', hi: 'नव वर्ष की शुभकामनाएँ', zh: '新年快乐', ja: '明けましておめでとう', ko: '새해 복 많이 받으세요', sw: 'Heri ya Mwaka Mpya'
}
export const newYearDefaults = {
  enabled: false, date: '2027-01-01', accent: '', snow: 90, countdown: true, fireworks: true, sound: true,
  globe: true, globeSnow: 600, tree: true, game: true, gameGifts: 12, gameSpeed: 1,
  frost: true, garland: true, village: true, capsule: true, card: true, share: true, secretMessage: '',
  ghost: true, guestbook: true, retro: '', aurora: true, cities: true, fortune: true, fortunes: '🍀 ✨\n🌟 🚀\n❤️ 🤝\n🎉 🏆',
  wheelOn: true, wheel: '💪\n📚\n✈️\n❤️\n💰\n🌱', lantern: true, painter: true, music: true, booth: true, boxes: true, toast: true
}
export type NewYearSettings = typeof newYearDefaults
export const newYearRanges: Record<string, [number, number, number]> = { snow: [0, 200, 10], globeSnow: [0, 1500, 50], gameGifts: [3, 30, 1], gameSpeed: [0.5, 3, 0.1] }

function isCalendarDate(value: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function normalizeNewYear(input: unknown): NewYearSettings {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  return Object.fromEntries(Object.entries(newYearDefaults).map(([k, d]) => {
    let v = src[k]
    if (typeof v !== typeof d) v = d
    else if (typeof v === 'number') v = Math.min(newYearRanges[k]![1], Math.max(newYearRanges[k]![0], v))
    else if (k === 'date' && !isCalendarDate(v as string)) v = d
    else if (k === 'accent' && !/^(#[0-9a-f]{6})?$/i.test(v as string)) v = d
    else if (typeof v === 'string') v = v.slice(0, 2000)
    return [k, v]
  })) as NewYearSettings
}
// Minuit de la date choisie, dans le fuseau du destinataire
export function midnightIn(date: string, timeZone: string) {
  const utc = Date.parse(`${date}T00:00:00Z`)
  try {
    const format = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    const offset = (at: number) => {
      const p = Object.fromEntries(format.formatToParts(at).map(x => [x.type, x.value]))
      return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`) - at
    }
    return utc - offset(utc - offset(utc))
  } catch { return utc }
}
// Le message secret ne quitte le serveur qu'à partir de minuit
export function publicNewYear(input: unknown, timeZone: string, now = Date.now()) {
  const s = normalizeNewYear(input)
  if (!s.enabled) return { ...newYearDefaults }
  return now < midnightIn(s.date, timeZone) ? { ...s, secretMessage: '' } : s
}
