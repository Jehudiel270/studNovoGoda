declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    displayName: string
    role: 'super_admin' | 'admin' | 'creator'
    canCreateSites?: boolean
    canCreatePermanentSites?: boolean
    adminScopes?: string[]
  }
}

export {}
