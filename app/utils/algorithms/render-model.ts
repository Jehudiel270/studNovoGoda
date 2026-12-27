import type { AlgorithmDefinition, AlgorithmResult } from './types'

export type RenderModel =
  | { kind: 'points'; frames: Array<{ points: NonNullable<AlgorithmResult['points']> }>; result: AlgorithmResult }
  | { kind: 'text'; lines: string[]; result: AlgorithmResult }
  | { kind: 'grid'; frames: number[][][]; result: AlgorithmResult }
  | { kind: 'frames-grid'; frames: number[][][]; result: AlgorithmResult }
  | { kind: 'frames-image'; frames: string[]; result: AlgorithmResult }
  | { kind: 'image'; src: string; width: number; height: number; result: AlgorithmResult }

const isMatrix = (value: unknown): value is number[][] =>
  Array.isArray(value) && value.every(row => Array.isArray(row) && row.every(Number.isFinite))

const isPngDataUrl = (value: unknown): value is string =>
  typeof value === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value)

export function createRenderModel(
  definition: AlgorithmDefinition,
  result: AlgorithmResult
): RenderModel {
  switch (definition.render) {
    case 'points': {
      const keyframes = Array.isArray(result.keyframes)
        ? result.keyframes.flatMap(frame => {
            if (!frame || typeof frame !== 'object' || !('points' in frame) || !Array.isArray(frame.points)) return []
            return [{ points: frame.points }]
          })
        : []
      const frames = keyframes.length ? keyframes : [{ points: result.points ?? [] }]
      return { kind: 'points', frames, result }
    }
    case 'text':
      return {
        kind: 'text',
        lines: Array.isArray(result.lines) ? result.lines.map(line => String(line)) : [],
        result
      }
    case 'grid': {
      const frames = Array.isArray(result.keyframes)
        ? result.keyframes.filter(isMatrix)
        : []
      if (!frames.length && isMatrix(result.cells)) frames.push(result.cells)
      return { kind: 'grid', frames, result }
    }
    case 'frames': {
      const frames = Array.isArray(result.frames) ? result.frames : []
      if (result.encoding === 'png_base64') {
        return { kind: 'frames-image', frames: frames.filter(isPngDataUrl), result }
      }
      return { kind: 'frames-grid', frames: frames.filter(isMatrix), result }
    }
    case 'image':
      return {
        kind: 'image',
        src: isPngDataUrl(result.data) ? result.data : '',
        width: Number.isFinite(result.width) ? Math.max(1, Number(result.width)) : 640,
        height: Number.isFinite(result.height) ? Math.max(1, Number(result.height)) : 640,
        result
      }
  }
}

export function animationInterval(fps: unknown): number {
  const safeFps = typeof fps === 'number' && Number.isFinite(fps) ? Math.min(60, Math.max(1, fps)) : 8
  return 1000 / safeFps
}
