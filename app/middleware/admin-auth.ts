export default defineNuxtRouteMiddleware(async (to) => {
  const { ready, loggedIn, fetch } = useUserSession()
  if (!ready.value) await fetch()

  if (to.path === '/admin/login' || to.path === '/admin/register') {
    if (loggedIn.value) return navigateTo('/admin')
    return
  }

  if (!loggedIn.value) return navigateTo('/admin/login')
})
