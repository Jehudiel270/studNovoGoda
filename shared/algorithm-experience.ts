export const ALGORITHM_IDS = [
  'caesar_love_message',
  'fibonacci_sunflower',
  'flood_fill_paint',
  'game_of_life_heart',
  'heart_bloom_trail',
  'heart_confetti_burst',
  'heart_constellation_map',
  'heart_frame_sequence',
  'heart_glow_particle_field',
  'heart_grid_pulse',
  'heart_pulse_points',
  'heart_rose_bloom',
  'heart_wave_ribbon',
  'huffman_love_tree',
  'love_text_console',
  'lsystem_heart_tree',
  'mandelbrot_julia_violet',
  'matrix_rain_violet',
  'maze_astar',
  'morphing_heart_contour',
  'nqueens_backtracking',
  'orbit_heart_cluster',
  'sorting_visualizer',
  'spirograph_orbits',
  'ab_test_significance',
  'break_even_chart',
  'cohort_retention_heatmap',
  'data_cleaning_report',
  'eoq_inventory',
  'funnel_conversion',
  'kmeans_customers',
  'monte_carlo_budget',
  'moving_average_forecast',
  'pareto_chart',
  'regression_scatter',
  'waterfall_profit'
] as const

export type GiftAlgorithmId = typeof ALGORITHM_IDS[number]
export type GiftAlgorithmParamValue = number | string | boolean

export interface GiftAlgorithmSettings {
  algorithmId: GiftAlgorithmId
  params: Record<string, GiftAlgorithmParamValue>
}

export const DEFAULT_ALGORITHM_SETTINGS: GiftAlgorithmSettings = {
  algorithmId: 'heart_constellation_map',
  params: {}
}

export function isGiftAlgorithmId(value: unknown): value is GiftAlgorithmId {
  return typeof value === 'string' && (ALGORITHM_IDS as readonly string[]).includes(value)
}

export function normalizeGiftAlgorithmSettings(value: unknown): GiftAlgorithmSettings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ...DEFAULT_ALGORITHM_SETTINGS, params: {} }
  }
  const record = value as Record<string, unknown>
  const algorithmId = isGiftAlgorithmId(record.algorithmId) ? record.algorithmId : DEFAULT_ALGORITHM_SETTINGS.algorithmId
  const params: Record<string, GiftAlgorithmParamValue> = {}
  if (typeof record.params === 'object' && record.params !== null && !Array.isArray(record.params)) {
    for (const [key, paramValue] of Object.entries(record.params)) {
      if (typeof paramValue === 'number' || typeof paramValue === 'string' || typeof paramValue === 'boolean') {
        params[key] = paramValue
      }
    }
  }
  return { algorithmId, params }
}
