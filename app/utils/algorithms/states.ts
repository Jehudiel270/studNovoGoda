export type RunState = 'idle' | 'loading-runtime' | 'loading-packages' | 'running' | 'ready' | 'error'

export function statusMessageFor(state: RunState, hasChanges: boolean): string {
  const messages: Record<RunState, string> = {
    idle: 'Le moteur Python local est prêt à démarrer.',
    'loading-runtime': 'Chargement du moteur Python local…',
    'loading-packages': 'Chargement local de NumPy et Pillow…',
    running: 'Exécution de l’algorithme dans un processus isolé…',
    ready: hasChanges ? 'Les paramètres ont changé. Relancez le rendu pour les appliquer.' : 'Rendu terminé.',
    error: ''
  }
  return messages[state]
}

export function errorMessageFor(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message
  if (typeof error === 'string' && error.trim()) return error
  return 'Une erreur inattendue est survenue.'
}
