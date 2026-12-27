import type { AlgorithmDefinition, AlgorithmParams, AlgorithmParameter, AlgorithmParamValue } from './types'

function assertBound(value: number, param: AlgorithmParameter): number {
  if (!Number.isFinite(value)) throw new Error(`${param.label} doit être un nombre valide.`)
  if (param.min !== undefined) value = Math.max(param.min, value)
  if (param.max !== undefined) value = Math.min(param.max, value)
  return value
}

export function normalizeParameter(param: AlgorithmParameter, input: unknown): AlgorithmParamValue {
  if (param.type === 'bool') {
    if (typeof input !== 'boolean') throw new Error(`${param.label} doit être activé ou désactivé.`)
    return input
  }

  if (param.type === 'select') {
    if (typeof input !== 'string' || !param.options?.includes(input)) {
      throw new Error(`Choix invalide pour « ${param.label} ».`)
    }
    return input
  }

  if (param.type === 'str') {
    if (typeof input !== 'string') throw new Error(`${param.label} doit être du texte.`)
    const value = param.max === undefined ? input : input.slice(0, param.max)
    if (param.min !== undefined && value.length < param.min) {
      throw new Error(`${param.label} doit contenir au moins ${param.min} caractères.`)
    }
    return value
  }

  if (input === '' || (typeof input === 'string' && !input.trim())) {
    throw new Error(`${param.label} doit être un nombre valide.`)
  }
  const numeric = typeof input === 'number' ? input : Number(input)
  const bounded = assertBound(numeric, param)
  return param.type === 'int' ? Math.round(bounded) : bounded
}

export function normalizeParams(
  definition: AlgorithmDefinition,
  input: Record<string, unknown>
): AlgorithmParams {
  const allowed = new Set(definition.params.map(param => param.name))
  const unknown = Object.keys(input).find(name => !allowed.has(name))
  if (unknown) throw new Error(`Paramètre inconnu : ${unknown}`)

  return Object.fromEntries(definition.params.map((param) => {
    const value = Object.hasOwn(input, param.name) ? input[param.name] : param.default
    return [param.name, normalizeParameter(param, value)]
  }))
}
