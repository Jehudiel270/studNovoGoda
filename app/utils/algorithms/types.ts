import type { GiftAlgorithmId } from '#shared/algorithm-experience'

export type AlgorithmId = GiftAlgorithmId

export type AlgorithmRenderType = 'points' | 'text' | 'grid' | 'frames' | 'image'
export type AlgorithmParamValue = number | string | boolean
export type AlgorithmParams = Record<string, AlgorithmParamValue>

export interface AlgorithmParameter {
  name: string
  label: string
  type: 'int' | 'float' | 'bool' | 'str' | 'select'
  min?: number
  max?: number
  options?: string[]
  default: AlgorithmParamValue
}

export interface AlgorithmAnimationMode {
  id: string
  label: string
  description: string
  speed: number
  params: Partial<AlgorithmParams>
}

export interface AlgorithmDefinition {
  id: AlgorithmId
  doc: string
  render: AlgorithmRenderType
  file: string
  params: AlgorithmParameter[]
  animationModes: AlgorithmAnimationMode[]
}

export interface Point {
  x: number
  y: number
  r?: number
  alpha?: number
  color?: string
}

export interface AlgorithmResult {
  points?: Point[]
  links?: Array<[number, number]>
  link_alpha?: number
  lines?: string[]
  color?: string
  line_delay?: number
  codes?: unknown
  bits?: unknown
  ratio?: unknown
  cols?: number
  rows?: number
  levels?: number
  cells?: number[][]
  keyframes?: Array<{ points: Point[] } | number[][]>
  fps?: number
  loop?: boolean
  palette?: string[]
  mask?: unknown
  encoding?: 'grid' | 'png_base64'
  frames?: Array<number[][] | string>
  width?: number
  height?: number
  data?: string
  frames_capped?: boolean
  [key: string]: unknown
}

export type WorkerStatus = 'loading-runtime' | 'loading-packages' | 'running'

export type WorkerRequest = {
  requestId: number
  algorithmId: AlgorithmId
  params: AlgorithmParams
  assetBase: string
}

export type WorkerResponse =
  | { requestId: number; type: 'status'; status: WorkerStatus }
  | { requestId: number; type: 'result'; result: AlgorithmResult }
  | { requestId: number; type: 'error'; error: string }
