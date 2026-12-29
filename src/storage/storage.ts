import { newStreak } from '../core/streak'
import { GUIDE } from '../core/guide'
import type { Progress } from '../core/types'

export const KEY = 'verbo-rush:progress'
export const BACKUP_KEY = 'verbo-rush:backup'
export const SCHEMA_VERSION = 1

export type Store = Pick<Storage, 'getItem' | 'setItem'>
type Raw = Record<string, unknown>

/** migrations[n] convierte datos de la versión n a la n + 1. Nunca se borra ninguna. */
export const migrations: Record<number, (d: Raw) => Raw> = {}

export const emptyProgress = (): Progress => ({
  schemaVersion: SCHEMA_VERSION,
  profile: {
    nickname: '', avatar: 'fox', route: 'explorer', level: 'A2', theme: 'system',
    sound: true, mic: false, clock: true, mode: 'trio', onboarded: false,
  },
  streak: newStreak(),
  verbs: {},
  records: {},
  learned: [],
  guide: 'learn',
  daily: [],
  playtime: { date: '', seconds: 0, notices: 0 },
})

const isObject = (x: unknown): x is Raw => typeof x === 'object' && x !== null && !Array.isArray(x)

export function migrate(data: Raw, steps = migrations, target = SCHEMA_VERSION): Raw {
  let d = data
  let v = Number(d.schemaVersion)
  if (!Number.isInteger(v) || v < 1) throw new Error('versión desconocida')
  if (v > target) throw new Error('versión más nueva que la app')
  while (v < target) {
    if (!steps[v]) throw new Error(`falta la migración ${v}`)
    d = { ...steps[v](d), schemaVersion: ++v }
  }
  return d
}

export function load(store: Store): Progress {
  const base = emptyProgress()
  let raw: string | null = null
  try {
    raw = store.getItem(KEY)
    if (!raw) return base
    const parsed: unknown = JSON.parse(raw)
    if (!isObject(parsed)) throw new Error('formato')
    const d = migrate(parsed) as Partial<Progress>
    // Los campos que falten toman su valor inicial.
    return {
      ...base, ...d, schemaVersion: SCHEMA_VERSION,
      profile: { ...base.profile, ...d.profile },
      // Quien ya jugaba empieza con su mejor racha: son, como mínimo, los días que ha practicado.
      streak: { ...base.streak, total: d.streak?.best ?? 0, ...d.streak },
      playtime: { ...base.playtime, ...d.playtime },
      verbs: isObject(d.verbs) ? d.verbs as Progress['verbs'] : {},
      records: isObject(d.records) ? d.records as Progress['records'] : {},
      learned: Array.isArray(d.learned) ? d.learned : [],
      guide: GUIDE.includes(d.guide!) ? d.guide! : 'learn',
      daily: Array.isArray(d.daily) ? d.daily : [],
    }
  } catch {
    // Antes de empezar de cero se guarda una copia de lo que no se pudo leer.
    try { if (raw) store.setItem(BACKUP_KEY, raw) } catch { /* sin espacio */ }
    return base
  }
}

export function save(store: Store, p: Progress): boolean {
  try {
    store.setItem(KEY, JSON.stringify(p))
    return true
  } catch {
    return false
  }
}
