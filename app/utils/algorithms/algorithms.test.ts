import assert from 'node:assert/strict'
import test from 'node:test'
import { createRenderModel } from './render-model.ts'
import { normalizeParameter } from './params.ts'
import { errorMessageFor, statusMessageFor } from './states.ts'
import type { AlgorithmDefinition, AlgorithmParameter, AlgorithmRenderType, AlgorithmResult } from './types.ts'

function parameter(options: Partial<AlgorithmParameter> & Pick<AlgorithmParameter, 'type' | 'default'>): AlgorithmParameter {
  return { name: 'value', label: 'Valeur', ...options }
}

function definition(render: AlgorithmRenderType): AlgorithmDefinition {
  return {
    id: 'caesar_love_message',
    doc: 'Test',
    render,
    file: '/algo-python/caesar_love_message.py',
    params: [],
    animationModes: []
  }
}

test('parameter bounds clamp numbers and limit strings', () => {
  assert.equal(normalizeParameter(parameter({ type: 'int', default: 4, min: 1, max: 8 }), -20), 1)
  assert.equal(normalizeParameter(parameter({ type: 'float', default: 4, min: 0.25, max: 2 }), 9), 2)
  assert.equal(normalizeParameter(parameter({ type: 'str', default: 'abc', min: 1, max: 3 }), 'message'), 'mes')
  assert.throws(() => normalizeParameter(parameter({ type: 'str', default: 'x', min: 1, max: 4 }), ''), /au moins 1/)
  assert.throws(() => normalizeParameter(parameter({ type: 'int', default: 1, min: 0, max: 4 }), Number.NaN), /nombre valide/)
})

test('select and boolean parameters accept only declared values', () => {
  assert.equal(normalizeParameter(parameter({ type: 'select', default: 'bfs', options: ['bfs', 'dfs'] }), 'dfs'), 'dfs')
  assert.throws(() => normalizeParameter(parameter({ type: 'select', default: 'bfs', options: ['bfs', 'dfs'] }), 'other'), /Choix invalide/)
  assert.equal(normalizeParameter(parameter({ type: 'bool', default: false }), true), true)
  assert.throws(() => normalizeParameter(parameter({ type: 'bool', default: false }), 'true'), /activé ou désactivé/)
})

test('the points renderer supports static points and keyframes', () => {
  const model = createRenderModel(definition('points'), {
    points: [{ x: 2, y: 3 }],
    keyframes: [{ points: [{ x: 4, y: 5 }] }]
  })
  assert.equal(model.kind, 'points')
  if (model.kind === 'points') assert.deepEqual(model.frames[0]?.points, [{ x: 4, y: 5 }])
})

test('the text renderer exposes every line', () => {
  const model = createRenderModel(definition('text'), { lines: ['un', 'deux'] })
  assert.equal(model.kind, 'text')
  if (model.kind === 'text') assert.deepEqual(model.lines, ['un', 'deux'])
})

test('the grid renderer supports cells and animated matrices', () => {
  const model = createRenderModel(definition('grid'), {
    cells: [[0]],
    keyframes: [[[1, 0], [0, 1]]]
  })
  assert.equal(model.kind, 'grid')
  if (model.kind === 'grid') assert.deepEqual(model.frames, [[[1, 0], [0, 1]]])
})

test('the frame renderer handles local grid frames and PNG data URIs', () => {
  const grid = createRenderModel(definition('frames'), { encoding: 'grid', frames: [[[0, 1]]] })
  const png = createRenderModel(definition('frames'), {
    encoding: 'png_base64',
    frames: ['data:image/png;base64,AA==', 'https://example.invalid/image.png']
  })
  assert.equal(grid.kind, 'frames-grid')
  if (grid.kind === 'frames-grid') assert.deepEqual(grid.frames, [[[0, 1]]])
  assert.equal(png.kind, 'frames-image')
  if (png.kind === 'frames-image') assert.deepEqual(png.frames, ['data:image/png;base64,AA=='])
})

test('the image renderer rejects non-local or non-PNG image sources', () => {
  const valid = createRenderModel(definition('image'), {
    data: 'data:image/png;base64,AA==',
    width: 32,
    height: 24
  })
  const invalid = createRenderModel(definition('image'), { data: 'https://example.invalid/image.png' })
  assert.equal(valid.kind, 'image')
  if (valid.kind === 'image') assert.deepEqual([valid.src, valid.width, valid.height], ['data:image/png;base64,AA==', 32, 24])
  assert.equal(invalid.kind, 'image')
  if (invalid.kind === 'image') assert.equal(invalid.src, '')
})

test('loading and error states provide accessible, non-empty messages', () => {
  assert.match(statusMessageFor('loading-runtime', false), /local/)
  assert.match(statusMessageFor('loading-packages', false), /NumPy et Pillow/)
  assert.equal(statusMessageFor('error', false), '')
  assert.equal(errorMessageFor(new Error('Worker failed')), 'Worker failed')
  assert.match(errorMessageFor(undefined), /inattendue/)
})

test('all format adapters retain their source results', () => {
  const result: AlgorithmResult = { lines: ['message'] }
  const model = createRenderModel(definition('text'), result)
  assert.equal(model.result, result)
})
