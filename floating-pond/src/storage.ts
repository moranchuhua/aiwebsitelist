import type { Save } from './types'
export const SAVE_KEY = 'floating-pond-v1'
export function loadSave(): Save {
  const defaults: Save = { version: 1, total: 0, unlocked: [], enabled: [], sound: false, volume: 0.35, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (!data || data.version !== 1) return defaults
    const total = Number.isSafeInteger(data.total) && data.total >= 0 ? data.total : 0
    const unlocked = Array.from({ length: Math.min(6, Math.floor(total / 5)) }, (_, i) => i)
    return { ...defaults, total, unlocked, enabled: Array.isArray(data.enabled) ? unlocked.filter(i => data.enabled.includes(i)) : [...unlocked], sound: data.sound === true, volume: typeof data.volume === 'number' && Number.isFinite(data.volume) ? Math.max(0, Math.min(1, data.volume)) : defaults.volume, reduced: typeof data.reduced === 'boolean' ? data.reduced : defaults.reduced }
  } catch { return defaults }
}
export function saveProgress(save: Save) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)) } catch { /* Private mode or full storage: the pond still runs. */ } }
