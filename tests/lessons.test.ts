import { describe, expect, it } from 'vitest'
import path from '../content/path.json'
import { conjugateQuestions, readingMs, tables } from '../src/core/conjugation'
import { emptyProgress } from '../src/storage/storage'
import { afterGame, guide } from '../src/core/guide'
import { getLesson, isDone, lessonsFor, lessonSteps, nextLesson, repeatLater, STAGES } from '../src/core/lessons'
import { seeded } from '../src/core/random'
import type { Route } from '../src/core/types'
import { getVerb, VERBS, verbsFor } from '../src/core/verbs'
import { MODES } from '../src/modes'

describe('camino', () => {
  it('cada verbo está en una sola lección y en su nivel', () => {
    const ids = Object.entries(path).flatMap(([level, ls]) => ls.flat().map((id) => [id, level]))
    expect(new Set(ids.map(([id]) => id))).toEqual(new Set(VERBS.map((v) => v.id)))
    expect(ids).toHaveLength(VERBS.length)
    ids.forEach(([id, level]) => expect(getVerb(id)!.level).toBe(level))
    expect(new Set(lessonsFor('explorer').flatMap((l) => l.verbs)).size).toBe(24)
  })
  it('recomienda la siguiente desde el nivel del jugador', () => {
    expect(nextLesson('explorer', 'A2', [])!.id).toBe('be-have')
    expect(nextLesson('explorer', 'A2', ['be'])!.id).toBe('be-have')
    expect(nextLesson('explorer', 'A2', ['be', 'have'])!.id).toBe('go-eat')
    expect(nextLesson('pro', 'B1', [])!.level).toBe('B1')
    expect(nextLesson('pro', 'B2', VERBS.filter((v) => v.level === 'B2').map((v) => v.id))!.level).toBe('A1')
    expect(nextLesson('pro', 'A1', VERBS.map((v) => v.id))).toBeUndefined()
    expect(isDone(getLesson('be-have')!, ['be', 'have'])).toBe(true)
  })
})

describe('guía de Explorador', () => {
  const verbs = (...ids: string[]) => ids.map((id) => getVerb(id)!)
  it('aprende, escribe, dilo, juega y vuelta a aprender', () => {
    const p = emptyProgress()
    expect(guide(p, getLesson('be-have'), [], true)).toMatchObject({ step: 'learn', path: 'leccion/be-have' })
    const known = verbs('be', 'have'), next = getLesson('go-eat')
    p.guide = 'write'
    const seen = []
    for (const mode of ['write', 'voice', 'trio']) {
      seen.push(guide(p, next, known, true).path)
      p.guide = afterGame(p.guide, mode)
    }
    expect(seen).toEqual(['jugar/write/leccion', 'jugar/voice/leccion', 'jugar/trio/aprendidos'])
    expect(guide(p, next, known, true).path).toBe('leccion/go-eat')
  })
  it('elegir otro juego no hace perder el turno', () => {
    expect(afterGame('write', 'trio')).toBe('write')
    expect(afterGame('voice', 'daily')).toBe('voice')
    expect(afterGame('learn', 'quiz')).toBe('learn')
  })
  it('sin voz ni micrófono salta Dilo, y al acabar el camino toca jugar', () => {
    const p = emptyProgress()
    p.guide = 'voice'
    expect(guide(p, undefined, verbs('be', 'have'), false).step).toBe('play')
    p.guide = 'learn'
    expect(guide(p, undefined, verbsFor('explorer'), true).path).toBe('jugar/quiz/aprendidos')
  })
})

describe('conjugación', () => {
  it('leer la tabla entera lleva entre 8 y 16 segundos', () => {
    for (const r of ['explorer', 'pro'] as const) for (const v of verbsFor(r)) {
      const total = tables(v, r).reduce((sum, x) => sum + readingMs(x), 0)
      expect(total).toBeGreaterThanOrEqual(8000)
      expect(total).toBeLessThanOrEqual(16000)
    }
  })
  it('be cambia con cada persona', () => {
    const [present, past] = tables(getVerb('be')!, 'explorer')
    expect(present.persons.map((p) => p.text)).toEqual(['am', 'is', 'are'])
    expect(past.persons.map((p) => [p.who.includes('she'), p.text])).toEqual([[true, 'was'], [false, 'were']])
  })
  it('tres opciones y ninguna válida de más, en todos los verbos', () => {
    for (const r of ['explorer', 'pro'] as Route[]) for (const v of verbsFor(r)) for (let s = 0; s < 6; s++) {
      const qs = conjugateQuestions(v, r, seeded(v.id + s))
      expect(qs).toHaveLength(r === 'pro' ? 5 : 4)
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(3)
        expect(q.options).toContain(q.answer)
        const persons = tables(v, r).find((x) => x.key === q.tense)!.persons
        expect(persons.find((p) => p.who.includes(q.who))!.text).toBe(q.answer)
      }
    }
  })
})

describe('lección', () => {
  it('sigue el orden conocer, conjugar y practicar', () => {
    const steps = lessonSteps(getLesson('go-eat')!, 'explorer', verbsFor('explorer'), seeded('l'))
    const order = steps.map((s) => STAGES.indexOf(s.stage))
    expect(order).toEqual([...order].sort())
    expect(steps.map((s) => s.kind).slice(0, 3)).toEqual(['card', 'card', 'table'])
  })
  it('un fallo se repite una vez, sin salir de su paso ni pasar a otro verbo', () => {
    const steps = lessonSteps(getLesson('go-eat')!, 'explorer', verbsFor('explorer'), seeded('l'))
    steps.forEach((s, i) => {
      if (s.kind !== 'question') return expect(repeatLater(steps, i)).toBe(steps)
      const more = repeatLater(steps, i)
      const j = more.findIndex((x) => x.kind === 'question' && x.again)
      expect(more).toHaveLength(steps.length + 1)
      expect(j).toBeGreaterThan(i)
      expect(more[j - 1].stage).toBe(s.stage)
      expect(repeatLater(more, j)).toBe(more)
    })
  })
})

it('jugar con lo aprendido solo pregunta esos verbos', () => {
  for (const r of ['explorer', 'pro'] as Route[]) for (const n of [2, 4, 12]) for (const mode of ['trio', 'quiz', 'write', 'timed', 'voice'] as const) {
    const from = verbsFor(r).slice(0, n)
    const round = MODES[mode].start({ route: r, level: 'A1', pool: verbsFor(r), from, progress: {}, day: '2026-12-29', rng: seeded(mode + n), mic: false, clock: true })
    let count = 0
    for (let q = round.next(); q && count < 40; q = round.next()) { count++; expect(from).toContain(q.verb); round.report(q, true) }
    expect(count).toBeGreaterThanOrEqual(mode === 'write' ? 6 : 4)
  }
})
