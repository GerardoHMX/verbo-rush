import { describe, expect, it } from 'vitest'
import { achievements, nextGoal } from '../src/core/achievements'
import { newStreak, playToday } from '../src/core/streak'
import { emptyProgress, KEY, load } from '../src/storage/storage'

const stored = (d: unknown) => load({ getItem: (k) => k === KEY ? JSON.stringify(d) : null, setItem: () => {} })

describe('días practicados', () => {
  it('suma uno por día, aunque se juegue varias veces', () => {
    let s = playToday(newStreak(), '2026-12-01')
    s = playToday(playToday(s, '2026-12-01'), '2026-12-02')
    expect(s.total).toBe(2)
  })
  it('no baja al perder la racha ni sube con el reloj atrasado', () => {
    let s = playToday(playToday(newStreak(), '2026-12-01'), '2026-12-20')
    expect([s.days, s.total]).toEqual([1, 2])
    s = playToday(s, '2026-12-10')
    expect(s.total).toBe(2)
  })
  it('quien ya jugaba empieza con su mejor racha', () => {
    expect(stored({ schemaVersion: 1, streak: { days: 2, best: 6, restDaysLeft: 1, lastPlayed: '2026-12-01' } }).streak.total).toBe(6)
    expect(stored({ schemaVersion: 1, streak: { days: 2, best: 6, total: 9, restDaysLeft: 1, lastPlayed: '2026-12-01' } }).streak.total).toBe(9)
    expect(stored({ schemaVersion: 1 }).streak.total).toBe(0)
  })
  it('siempre hay una meta por delante', () => {
    expect([0, 2, 3, 99, 100, 149, 150].map(nextGoal)).toEqual([3, 3, 7, 100, 150, 150, 200])
  })
})

it('el resumen empieza a cero y cuenta medallas y verbos aprendidos', () => {
  const p = emptyProgress()
  expect(Object.values(achievements(p, '2026-12-01')).every((n) => n === 0)).toBe(true)
  const f = (correctDays: number) => ({ correctDays, step: 0, lastCorrect: null, lastMiss: null, nextReview: '2026-12-01', misses: 0 })
  p.verbs = { go: { past: f(5), participle: f(5), meaning: f(5), third: f(5) }, eat: { past: f(1), participle: f(1), meaning: f(1), third: f(1) } }
  p.learned = ['go', 'eat']
  expect(achievements(p, '2026-12-01')).toMatchObject({ gold: 1, silver: 0, bronze: 1, learned: 2 })
})
