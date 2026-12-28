export function publicSitePath(code: string): string {
  return `/v/${encodeURIComponent(code)}`
}

export function publicSiteUrl(code: string, origin: string): string {
  return new URL(publicSitePath(code), origin).toString()
}
