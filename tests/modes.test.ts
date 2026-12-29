import { describe, expect, it } from 'vitest'
import { seeded } from '../src/core/random'
import type { Route } from '../src/core/types'
import { getVerb, verbsFor } from '../src/core/verbs'
import { MODES } from '../src/modes'
import type { ModeContext, Round } from '../src/modes/types'
import { UNTIMED_QUESTIONS } from '../src/modes/timed'

const ctx = (route: Route, o: Partial<ModeContext> = {}): ModeContext => ({
  route, level: 'B2', pool: verbsFor(route), progress: {}, day: '2026-12-29', rng: seeded('x'), mic: false, clock: true, ...o,
})
const drain = (r: Round, ok = true) => {
  const out = []
  for (let q = r.next(); q && out.length < 100; q = r.next()) { out.push(q); r.report(q, ok) }
  return out
}

describe('modos', () => {
  it('Trío: diez preguntas, y en Explorador nunca el participio', () => {
    expect(drain(MODES.trio.start(ctx('pro')))).toHaveLength(10)
    expect(drain(MODES.trio.start(ctx('explorer'))).some((q) => q.form === 'participle')).toBe(false)
  })
  it('Trío: un fallo vuelve a salir una sola vez', () => {
    const r = MODES.trio.start(ctx('pro'))
    const first = r.next()!
    r.report(first, false)
    const rest = drain(r)
    expect(rest).toHaveLength(10)
    const same = (q: (typeof rest)[number]) => q.verb.id === first.verb.id && q.form === first.form
    expect(same(rest[2])).toBe(true)
    expect(drain(MODES.trio.start(ctx('pro')), false).length).toBeLessThanOrEqual(20)
  })
  it('Trío con micrófono añade una ronda de voz', () => {
    expect(drain(MODES.trio.start(ctx('pro', { mic: true }))).filter((q) => q.kind === 'say')).toHaveLength(1)
  })
  it('Trío con un solo verbo no pregunta otros', () => {
    const qs = drain(MODES.trio.start(ctx('explorer', { only: getVerb('sing') })))
    expect(new Set(qs.map((q) => q.verb.id))).toEqual(new Set(['sing']))
  })
  it('Contrarreloj: con reloj no se acaba; sin reloj tiene final', () => {
    expect(MODES.timed.start(ctx('pro')).seconds).toBe(60)
    expect(MODES.timed.start(ctx('pro', { clock: false })).seconds).toBe(60)
    expect(MODES.timed.start(ctx('explorer')).seconds).toBe(120)
    expect(drain(MODES.timed.start(ctx('pro')))).toHaveLength(100)
    expect(drain(MODES.timed.start(ctx('explorer', { clock: false })))).toHaveLength(UNTIMED_QUESTIONS)
  })
  it('Quiz: diez oraciones con verbos distintos, sin repetir fallos', () => {
    for (const r of ['explorer', 'pro'] as Route[]) {
      const qs = drain(MODES.quiz.start(ctx(r)), false)
      expect(qs).toHaveLength(10)
      expect(new Set(qs.map((q) => q.verb.id)).size).toBe(10)
      if (r === 'explorer') expect(qs.some((q) => q.form === 'participle')).toBe(false)
    }
  })
  it('Escribe: diez verbos distintos y los fallos vuelven a salir', () => {
    const qs = drain(MODES.write.start(ctx('pro')))
    expect(new Set(qs.map((q) => q.verb.id)).size).toBe(10)
    expect(qs.every((q) => q.kind === 'write' && q.form === 'meaning')).toBe(true)
    expect(drain(MODES.write.start(ctx('pro')), false).length).toBe(20)
  })
  it('Voz: sin micrófono todo es escuchar y elegir', () => {
    expect(drain(MODES.voice.start(ctx('pro'))).every((q) => q.kind === 'listen')).toBe(true)
    expect(drain(MODES.voice.start(ctx('pro', { mic: true }))).every((q) => q.kind === 'say')).toBe(true)
  })
  it('Reto diario: igual para todos en la misma ruta y fecha', () => {
    const run = (o: Partial<ModeContext>, r: Route = 'pro') => JSON.stringify(drain(MODES.daily.start(ctx(r, o))))
    expect(run({ rng: seeded('1') })).toBe(run({ rng: seeded('2'), progress: { sing: {} }, mic: true }))
    expect(run({})).not.toBe(run({ day: '2026-12-30' }))
  })
})
