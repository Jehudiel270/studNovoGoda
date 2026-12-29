export default defineNuxtRouteMiddleware(async (to) => {
  const { ready, loggedIn, fetch } = useUserSession()
  if (!ready.value) await fetch()

  if (to.path === '/workspace/login' || to.path === '/workspace/register') {
    if (loggedIn.value) return navigateTo('/workspace')
    return
  }

  if (!loggedIn.value) return navigateTo('/workspace/login')
})
