export function canListDashboardSite(
  adminId: string,
  ownerId: string,
  hasExplicitGrant: boolean
): boolean {
  return ownerId === adminId || hasExplicitGrant
}
