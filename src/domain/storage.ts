import type { KBState, KBStatePersisted } from './types'

const STORAGE_KEY = 'kb_state_v1'

export function loadState(): KBState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as KBStatePersisted
    if (!parsed || parsed.version !== 1) return null
    return parsed
  } catch {
    return null
  }
}

export function saveState(state: KBState): void {
  try {
    const raw = JSON.stringify(state)
    localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // no-op
  }
}

