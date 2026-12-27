import { loadPyodide, type PyodideInterface } from 'pyodide'
import { getAlgorithm } from '../utils/algorithms/registry'
import type { AlgorithmId, WorkerRequest, WorkerResponse } from '../utils/algorithms/types'

let runtime: Promise<PyodideInterface> | undefined
let packages: Promise<unknown> | undefined
let queue = Promise.resolve()

const post = (message: WorkerResponse) => self.postMessage(message)

async function loadRuntime(request: WorkerRequest): Promise<PyodideInterface> {
  if (!runtime) {
    post({ requestId: request.requestId, type: 'status', status: 'loading-runtime' })
    const root = new URL(request.assetBase, self.location.href)
    if (root.origin !== self.location.origin || !root.pathname.endsWith('/')) {
      throw new Error('URL locale des ressources invalide.')
    }

    const indexURL = new URL('pyodide/', root).href
    runtime = loadPyodide({
      indexURL,
      packageBaseUrl: indexURL,
      lockFileURL: new URL('pyodide-lock.json', indexURL).href
    })
  }

  try {
    const pyodide = await runtime
    if (!packages) {
      post({ requestId: request.requestId, type: 'status', status: 'loading-packages' })
      packages = pyodide.loadPackage(['numpy', 'pillow'])
    }
    try {
      await packages
    } catch (error) {
      packages = undefined
      throw error
    }
    return pyodide
  } catch (error) {
    runtime = undefined
    throw error
  }
}

async function execute(request: WorkerRequest): Promise<void> {
  try {
    const definition = getAlgorithm(request.algorithmId as AlgorithmId)
    const pyodide = await loadRuntime(request)
    post({ requestId: request.requestId, type: 'status', status: 'running' })

    const assetRoot = new URL(request.assetBase, self.location.href)
    const sourceUrl = new URL(`algo-python/${definition.id}.py`, assetRoot)
    if (sourceUrl.origin !== self.location.origin) throw new Error('Source d’algorithme invalide.')
    const response = await fetch(sourceUrl)
    if (!response.ok) throw new Error(`Impossible de charger le code (${response.status}).`)
    const source = await response.text()

    const pythonParams = pyodide.toPy(request.params)
    try {
      pyodide.globals.set('params', pythonParams)
      await pyodide.runPythonAsync(source)
      const pyResult = await pyodide.runPythonAsync('run(params)')
      try {
        const result = pyResult.toJs({ dict_converter: Object.fromEntries })
        post({ requestId: request.requestId, type: 'result', result: JSON.parse(JSON.stringify(result)) })
      } finally {
        pyResult.destroy()
      }
    } finally {
      pyodide.globals.delete('params')
      pythonParams.destroy()
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'
    post({ requestId: request.requestId, type: 'error', error: message })
  }
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  queue = queue.then(() => execute(event.data))
}
