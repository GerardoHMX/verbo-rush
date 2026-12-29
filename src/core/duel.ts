import { choice, naiveParticiple, naivePast } from './questions'
import { shuffle, type Rng } from './random'
import type { Family, Level, Verb } from './types'
import { label, playable } from './verbs'

/** Rondas del duelo, en el orden en que se juegan. */
export const DUEL_TENSES = ['infinitive', 'present', 'past', 'future', 'gerund', 'participle'] as const
export type DuelTense = (typeof DUEL_TENSES)[number]
/** Verbos por tiempo; 0 son todos los del nivel. */
export const DUEL_SIZES = [10, 20, 50, 0] as const
export const TENSE_FAMILY: Record<DuelTense, Family | null> = {
  infinitive: null, present: 'present', past: 'past', future: 'future', gerund: 'present', participle: 'perfect',
}

export interface DuelQuestion { verb: Verb; tense: DuelTense; options: string[]; answer: string }
export interface DuelRound { tense: DuelTense; questions: DuelQuestion[] }

/** Una pregunta con cuatro opciones y una sola válida. */
export function duelQuestion(verb: Verb, tense: DuelTense, pool: Verb[], rng: Rng): DuelQuestion {
  if (tense === 'present' || tense === 'past' || tense === 'participle') {
    const { options, answer } = choice({ verb: verb.id, form: tense === 'present' ? 'third' : tense }, pool, rng)
    return { verb, tense, options, answer }
  }
  let answer = verb.base
  let wrong: string[]
  if (tense === 'infinitive') {
    wrong = shuffle(pool, rng).filter((v) => v.id !== verb.id && !v.translation.some((x) => verb.translation.includes(x))).map((v) => v.base)
  } else {
    const naive = naivePast(verb.base)
    const own = [verb.thirdPerson, verb.past[0], verb.participle[0], naive]
    if (tense === 'future') {
      answer = `will ${verb.base}`
      wrong = [...shuffle([verb.gerund, ...own], rng), naiveParticiple(verb.base)].filter((w) => w !== verb.base).map((w) => `will ${w}`)
    } else {
      answer = verb.gerund
      // Error típico (writeing), salvo que sea la grafía americana (traveling).
      const american = verb.type === 'regular' && verb.variants?.past?.includes(naive)
      wrong = [...(american ? [] : [`${verb.base}ing`]), ...shuffle([verb.base, ...own], rng), naiveParticiple(verb.base)]
    }
  }
  return { verb, tense, answer, options: shuffle([answer, ...[...new Set(wrong)].filter((w) => w !== answer).slice(0, 3)], rng) }
}

/** Una ronda por tiempo. Los verbos no se repiten hasta agotar los del nivel. */
export function createDuel(level: Level, tenses: readonly DuelTense[], size: number, rng: Rng): DuelRound[] {
  const pool = playable('pro', level)
  const n = size ? Math.min(size, pool.length) : pool.length
  let bag: Verb[] = []
  return DUEL_TENSES.filter((x) => tenses.includes(x)).map((tense) => {
    const used = new Set<string>()
    const questions = Array.from({ length: n }, () => {
      if (!bag.some((v) => !used.has(v.id))) bag = [...bag, ...shuffle(pool, rng)]
      const [verb] = bag.splice(bag.findIndex((v) => !used.has(v.id)), 1)
      used.add(verb.id)
      return duelQuestion(verb, tense, pool, rng)
    })
    return { tense, questions }
  })
}

export interface DuelRow { tense: DuelTense; right: number; asked: number }
/** Fácil: sin tiempo. Normal: cuenta lo que se tarda en contestar. Difícil: unos segundos por pregunta. */
export const DUEL_MODES = ['easy', 'normal', 'hard'] as const
export type DuelMode = (typeof DUEL_MODES)[number]
export const HARD_SECONDS = 5

/** `3:07`. */
export function clock(ms: number): string {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export interface DuelResult { level: Level; mode: DuelMode; ms: number; rows: DuelRow[]; right: number; asked: number }

/** Si se termina antes, solo cuenta lo contestado. */
export function duelResult(level: Level, mode: DuelMode, all: DuelRow[], ms: number): DuelResult {
  const rows = all.filter((r) => r.asked)
  return { level, mode, ms, rows, right: rows.reduce((n, r) => n + r.right, 0), asked: rows.reduce((n, r) => n + r.asked, 0) }
}

/** Lo que se ve al preguntar: el significado en Infinitivo y el verbo en las demás. */
export const promptOf = (q: DuelQuestion) => (q.tense === 'infinitive' ? label(q.verb, 'meaning') : q.verb.base)
