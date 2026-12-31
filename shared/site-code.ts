export function isValidSiteCode(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{5,31}$/.test(value)
}
