export default defineNuxtRouteMiddleware(async (to) => {
  const { ready, loggedIn, fetch, user } = useUserSession()
  if (!ready.value) await fetch()

  if (to.path === '/admin/login' || to.path === '/admin/register') {
    if (loggedIn.value) return navigateTo('/admin')
    return
  }

  if (!loggedIn.value) return navigateTo('/admin/login')

  if (to.path === '/admin' && user.value?.role === 'admin') {
    const scopes = Array.isArray(user.value.adminScopes) ? user.value.adminScopes as string[] : []
    if (!scopes.includes('overview') && !scopes.includes('sites')) {
      const firstAvailableRoute = [
        ['accounts', '/admin/invitations'],
        ['replies', '/admin/replies'],
        ['letters', '/admin/letters'],
        ['new-year', '/admin/new-year'],
        ['security', '/admin/security'],
        ['media', '/admin/media']
      ].find(([scope]) => scopes.includes(scope!))?.[1]
      if (firstAvailableRoute) return navigateTo(firstAvailableRoute)
    }
  }
})
