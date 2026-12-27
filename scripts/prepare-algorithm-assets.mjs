import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pyodideRoot = dirname(require.resolve('pyodide/package.json'))
const pyodidePackage = JSON.parse(await readFile(join(pyodideRoot, 'package.json'), 'utf8'))
const lock = JSON.parse(await readFile(join(pyodideRoot, 'pyodide-lock.json'), 'utf8'))
const registry = JSON.parse(await readFile(join(root, 'site-algos', 'registry.json'), 'utf8'))
const analystRegistry = JSON.parse(await readFile(join(root, 'site-algos', 'registry-analyste.json'), 'utf8'))
const algorithmsSource = join(root, 'site-algos', 'public', 'algos')
const analystAlgorithmsSource = join(root, 'site-algos', 'analyste', 'public', 'algos')
const algorithmsPublic = join(root, 'public', 'algo-python')
const pyodidePublic = join(root, 'public', 'pyodide')

if (registry.length !== 24) throw new Error(`Le registre doit contenir 24 algorithmes (reçu : ${registry.length}).`)
if (analystRegistry.length !== 12) throw new Error(`Le registre analyste doit contenir 12 algorithmes (reçu : ${analystRegistry.length}).`)
const allAlgorithms = [...registry, ...analystRegistry]
const algorithmIds = new Set(allAlgorithms.map(algorithm => algorithm.id))
if (algorithmIds.size !== allAlgorithms.length) throw new Error('Les registres d’algorithmes contiennent des identifiants en double.')
await mkdir(algorithmsPublic, { recursive: true })
await mkdir(pyodidePublic, { recursive: true })

for (const algorithm of allAlgorithms) {
  if (!/^[a-z0-9_]+$/.test(algorithm.id) || algorithm.file !== `public/algos/${algorithm.id}.py`) {
    throw new Error(`Entrée de registre invalide : ${algorithm.id}`)
  }
  const sourceRoot = analystRegistry.some(entry => entry.id === algorithm.id) ? analystAlgorithmsSource : algorithmsSource
  await copyFile(join(sourceRoot, `${algorithm.id}.py`), join(algorithmsPublic, `${algorithm.id}.py`))
}

for (const file of ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  await copyFile(join(pyodideRoot, file), join(pyodidePublic, file))
}

async function ensureWheel(packageName) {
  const entry = lock.packages[packageName]
  if (!entry?.file_name || !entry.sha256) throw new Error(`Le wheel local de ${packageName} est absent du verrou Pyodide.`)
  const destination = join(pyodidePublic, entry.file_name)
  try {
    const existing = await readFile(destination)
    if (createHash('sha256').update(existing).digest('hex') === entry.sha256) return
  } catch {
    // The pinned wheel is downloaded below if it is not already present.
  }

  const url = `https://cdn.jsdelivr.net/pyodide/v${pyodidePackage.version}/full/${entry.file_name}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Échec du téléchargement local de ${entry.file_name} (${response.status}).`)
  const wheel = Buffer.from(await response.arrayBuffer())
  const digest = createHash('sha256').update(wheel).digest('hex')
  if (digest !== entry.sha256) throw new Error(`La vérification SHA-256 du wheel ${entry.file_name} a échoué.`)
  await writeFile(destination, wheel)
}

await Promise.all([ensureWheel('numpy'), ensureWheel('pillow')])
console.log(`Ressources locales préparées : ${allAlgorithms.length} algorithmes, Pyodide ${pyodidePackage.version}, NumPy et Pillow.`)
