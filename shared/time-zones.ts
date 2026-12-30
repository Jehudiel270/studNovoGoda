type IntlWithTimeZoneList = typeof Intl & {
  supportedValuesOf?: (key: 'timeZone') => string[]
}

export type TimeZoneOption = { value: string, label: string }
export type TimeZoneGroup = { label: string, options: TimeZoneOption[] }

const intlWithTimeZoneList = Intl as IntlWithTimeZoneList
const timeZoneIds = [...new Set([
  'UTC',
  ...(intlWithTimeZoneList.supportedValuesOf?.('timeZone') ?? [
    'Africa/Abidjan', 'Africa/Porto-Novo', 'America/Los_Angeles', 'America/Montreal',
    'America/New_York', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/London', 'Europe/Paris',
    'Pacific/Auckland'
  ])
])].sort()

export function isValidTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export function getTimeZoneGroups(language: string, at = Date.now()): TimeZoneGroup[] {
  const groups = new Map<string, TimeZoneOption[]>()
  for (const value of timeZoneIds) {
    const [region] = value.split('/')
    const label = region ?? 'UTC'
    const parts = new Intl.DateTimeFormat(language, {
      timeZone: value,
      timeZoneName: 'shortOffset'
    }).formatToParts(at)
    const rawOffset = parts.find(part => part.type === 'timeZoneName')?.value ?? 'GMT'
    const offset = rawOffset.replace(/^GMT/, 'UTC')
    const options = groups.get(label) ?? []
    options.push({ value, label: `${value} · ${offset}` })
    groups.set(label, options)
  }
  return [...groups.entries()]
    .map(([label, options]) => ({ label, options }))
    .sort((left, right) => left.label.localeCompare(right.label, language))
}
