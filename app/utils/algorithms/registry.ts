import { algos } from '../../data/algos'
import { ALGORITHM_IDS, isGiftAlgorithmId } from '#shared/algorithm-experience'
import type { AlgorithmDefinition, AlgorithmId, AlgorithmParameter, AlgorithmParams } from './types'

const renderTypes = {
  points: 'points',
  frames: 'frames',
  grille: 'grid',
  texte: 'text',
  image: 'image'
} as const

const parameterTypes = {
  integer: 'int',
  number: 'float',
  boolean: 'bool',
  select: 'select',
  text: 'str'
} as const

function toAlgorithmDefinition(entry: typeof algos[number]): AlgorithmDefinition {
  if (!isGiftAlgorithmId(entry.id)) throw new Error(`Algorithme inconnu dans le registre : ${entry.id}`)

  return {
    id: entry.id,
    doc: entry.description,
    render: renderTypes[entry.renderType],
    file: entry.file,
    params: entry.parameters.map((parameter): AlgorithmParameter => ({
      ...parameter,
      type: parameterTypes[parameter.type]
    })),
    animationModes: entry.animationModes
  }
}

export const algorithmRegistry = algos.map(toAlgorithmDefinition)

if (algorithmRegistry.length !== ALGORITHM_IDS.length
  || new Set(algorithmRegistry.map(entry => entry.id)).size !== ALGORITHM_IDS.length
  || algorithmRegistry.some(entry => !ALGORITHM_IDS.includes(entry.id))) {
  throw new Error('Le registre des algorithmes est incomplet ou contient un identifiant inconnu.')
}

export function getAlgorithm(id: AlgorithmId): AlgorithmDefinition {
  const definition = algorithmRegistry.find(entry => entry.id === id)
  if (!definition) throw new Error(`Algorithme inconnu : ${id}`)
  return definition
}

export function getDefaultParams(id: AlgorithmId): AlgorithmParams {
  return Object.fromEntries(getAlgorithm(id).params.map(param => [param.name, param.default]))
}

export const defaultAlgorithmId: AlgorithmId = algorithmRegistry[0]!.id
