import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, toDay } from '../src/core/dates'
import { formMedal, recordAnswer, verbMedal } from '../src/core/mastery'
import { seeded } from '../src/core/random'
import { pickItems } from '../src/core/session'
import { currentStreak, newStreak, playToday } from '../src/core/streak'
import { pointsFor } from '../src/core/scoring'
import { getVerb, playable, verbsFor } from '../src/core/verbs'
import type { FormProgress, VerbProgress } from '../src/core/types'

const D = '2026-12-29'

describe('fechas', () => {
  it('usa el día local y cruza meses y años', () => {
    expect(toDay(new Date(2026, 11, 29, 23, 59))).toBe(D)
    expect(toDay(new Date(2026, 11, 29, 0, 1))).toBe(D)
    expect(addDays(D, 3)).toBe('2027-01-01')
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
  })
})

describe('dominio', () => {
  const play = (days: number[]) => days.reduce<FormProgress | undefined>((p, n) => recordAnswer(p, true, addDays(D, n)), undefined)!

  it('repetir el mismo día no suma', () => {
    const p = play([0, 0, 0])
    expect(p.correctDays).toBe(1)
    expect(p.nextReview).toBe(addDays(D, 1))
  })
  it('sigue los intervalos 1, 3, 7, 14 y 30', () => {
    const seen: number[] = []
    let p: FormProgress | undefined
    let day = D
    for (let i = 0; i < 6; i++) {
      p = recordAnswer(p, true, day)
      seen.push(daysBetween(day, p.nextReview))
      day = p.nextReview
    }
    expect(seen).toEqual([1, 3, 7, 14, 30, 30])
  })
  it('da bronce, plata y oro con 1, 3 y 5 días', () => {
    expect([[], [0], [0, 1], [0, 1, 2], [0, 1, 2, 3, 4]].map((d) => formMedal(d.length ? play(d) : undefined)))
      .toEqual(['new', 'bronze', 'bronze', 'silver', 'gold'])
  })
  it('un fallo adelanta el repaso sin quitar la medalla', () => {
    const p = recordAnswer(play([0, 1, 2]), false, addDays(D, 5))
    expect(formMedal(p)).toBe('silver')
    expect(p.nextReview).toBe(addDays(D, 6))
    expect(recordAnswer(p, true, addDays(D, 5)).nextReview).toBe(addDays(D, 6))
  })
  it('la medalla del verbo depende de las formas de la ruta', () => {
    const v: VerbProgress = { past: play([0, 1, 2]), meaning: play([0]) }
    expect(verbMedal(v, 'explorer')).toBe('bronze')
    expect(verbMedal(v, 'pro')).toBe('new')
  })
})

describe('racha', () => {
  it('suma un día y no repite en el mismo', () => {
    const s = playToday(playToday(newStreak(), D), D)
    expect(s.days).toBe(1)
    expect(playToday(s, addDays(D, 1)).days).toBe(2)
  })
  it('un descanso salva un día perdido; dos perdidos reinician', () => {
    const s = playToday(newStreak(), D)
    expect(playToday(s, addDays(D, 2))).toMatchObject({ days: 2, restDaysLeft: 0 })
    expect(playToday(s, addDays(D, 3))).toMatchObject({ days: 1, restDaysLeft: 1 })
    expect(currentStreak(s, addDays(D, 2))).toEqual({ days: 1, rests: 0 })
    expect(currentStreak(s, addDays(D, 3)).days).toBe(0)
  })
  it('gana un descanso cada siete días, con tope', () => {
    let s = newStreak()
    for (let i = 0; i < 21; i++) s = playToday(s, addDays(D, i))
    expect(s).toMatchObject({ days: 21, best: 21, restDaysLeft: 2 })
  })
})

describe('selección de preguntas', () => {
  const pool = verbsFor('pro')
  const fp = (nextReview: string): FormProgress => ({ correctDays: 1, step: 1, lastCorrect: D, lastMiss: null, nextReview, misses: 0 })

  it('un jugador nuevo repite pocos verbos', () => {
    const items = pickItems(pool, {}, 'pro', D, seeded('a'))
    expect(items).toHaveLength(10)
    expect(new Set(items.map((i) => i.verb)).size).toBeLessThanOrEqual(4)
  })
  it('mezcla 6 repasos, 3 en curso y 1 nuevo', () => {
    const progress: Record<string, VerbProgress> = {}
    pool.slice(0, 10).forEach((v) => (progress[v.id] = { past: fp(D), participle: fp(D) }))
    pool.slice(10, 20).forEach((v) => (progress[v.id] = { past: fp(addDays(D, 3)), participle: fp(addDays(D, 3)) }))
    const items = pickItems(pool, progress, 'pro', D, seeded('b'))
    const n = (from: number, to: number) => items.filter((i) => pool.slice(from, to).some((v) => v.id === i.verb)).length
    expect([n(0, 10), n(10, 20), n(20, pool.length)]).toEqual([6, 3, 1])
  })
  it('los verbos nuevos son del nivel elegido', () => {
    const items = pickItems(playable('pro', 'B1'), {}, 'pro', D, seeded('n'))
    items.forEach((i) => expect(getVerb(i.verb)!.level).toBe('B1'))
  })
  it('no repite verbo seguido si hay alternativa', () => {
    for (let s = 0; s < 50; s++) {
      const items = pickItems(pool, {}, 'pro', D, seeded(String(s)))
      items.slice(1).forEach((it, i) => expect(it.verb).not.toBe(items[i].verb))
    }
  })
})

it('el combo multiplica con tope y la voz da extra', () => {
  expect([pointsFor(1), pointsFor(4), pointsFor(9), pointsFor(1, true)]).toEqual([10, 40, 50, 30])
})
