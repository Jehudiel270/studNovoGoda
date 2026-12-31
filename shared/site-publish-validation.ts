const SYSTEM_MANAGED_SECTION_KINDS = new Set([
  'home',
  'games',
  'reply',
  'music',
  'memories',
  'algorithms',
  'new-year'
])

export function isSystemManagedSection(kind: string): boolean {
  return SYSTEM_MANAGED_SECTION_KINDS.has(kind)
}
