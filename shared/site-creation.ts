export function canCreateGiftSite(role: string | undefined, hasSitesScope: boolean): boolean {
  return role === 'super_admin' || role === 'creator' || (role === 'admin' && hasSitesScope)
}
