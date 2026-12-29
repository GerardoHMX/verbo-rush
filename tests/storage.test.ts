import { describe, expect, it } from 'vitest'
import { BACKUP_KEY, emptyProgress, KEY, load, migrate, save } from '../src/storage/storage'

const memory = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init))
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('guardado', () => {
  it('conserva el progreso al cerrar y abrir', () => {
    const s = memory()
    const p = emptyProgress()
    p.profile.nickname = 'Leo'
    p.records['timed:pro'] = 27
    expect(save(s, p)).toBe(true)
    expect(load(s)).toEqual(p)
  })
  it('completa los campos que falten', () => {
    const p = load(memory({ [KEY]: '{"schemaVersion":1,"profile":{"nickname":"Leo"}}' }))
    expect(p.profile).toMatchObject({ nickname: 'Leo', route: 'explorer', mic: false })
    expect(p.streak.restDaysLeft).toBe(1)
  })
  it.each(['{roto', '[]', '{"schemaVersion":99}'])('guarda copia de lo que no puede leer: %s', (raw) => {
    const s = memory({ [KEY]: raw })
    expect(load(s)).toEqual(emptyProgress())
    expect(s.getItem(BACKUP_KEY)).toBe(raw)
  })
  it('encadena migraciones', () => {
    const steps = { 1: (d: object) => ({ ...d, a: 1 }), 2: (d: object) => ({ ...d, b: 2 }) }
    expect(migrate({ schemaVersion: 1 }, steps, 3)).toEqual({ schemaVersion: 3, a: 1, b: 2 })
  })
  it('no falla si el almacenamiento está bloqueado', () => {
    const s = { getItem() { throw new Error() }, setItem() { throw new Error() } }
    expect(load(s)).toEqual(emptyProgress())
    expect(save(s, emptyProgress())).toBe(false)
  })
})
