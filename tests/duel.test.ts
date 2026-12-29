import { describe, expect, it } from 'vitest'
import { clock, createDuel, DUEL_MODES, DUEL_SIZES, DUEL_TENSES, duelQuestion, duelResult } from '../src/core/duel'
import { CODE_LENGTH, duelFrom, findCode, makeCode, readCode, showCode } from '../src/core/duelCode'
import { seeded } from '../src/core/random'
import { acceptedForms, getVerb, LEVELS, playable, VERBS } from '../src/core/verbs'

describe('duelo', () => {
  it('cuatro opciones distintas y una sola válida, en todos los verbos y tiempos', () => {
    for (const v of VERBS) for (const x of DUEL_TENSES) for (let s = 0; s < 4; s++) {
      const q = duelQuestion(v, x, VERBS, seeded(v.id + x + s))
      expect(new Set(q.options).size, `${v.id} ${x}`).toBe(4)
      const wrong = q.options.filter((o) => o !== q.answer)
      expect(wrong).toHaveLength(3)
      if (x === 'infinitive') wrong.forEach((o) => expect(getVerb(o)!.translation.some((m) => v.translation.includes(m))).toBe(false))
      if (x === 'past' || x === 'participle') wrong.forEach((o) => expect(acceptedForms(v, x)).not.toContain(o))
    }
    expect(duelQuestion(getVerb('eat')!, 'future', VERBS, seeded('a')).answer).toBe('will eat')
    expect(duelQuestion(getVerb('write')!, 'gerund', VERBS, seeded('a')).options).toContain('writeing')
    for (let s = 0; s < 20; s++) expect(duelQuestion(getVerb('travel')!, 'gerund', VERBS, seeded(`${s}`)).options).not.toContain('traveling')
  })
  it('una ronda por tiempo, en su orden, sin repetir verbos dentro de cada una', () => {
    for (const l of LEVELS) for (const size of [10, 50, 0]) {
      const allowed = playable('pro', l)
      const rounds = createDuel(l, ['past', 'infinitive', 'gerund'], size, seeded(l))
      expect(rounds.map((r) => r.tense)).toEqual(['infinitive', 'past', 'gerund'])
      for (const { questions } of rounds) {
        expect(questions).toHaveLength(size || allowed.length)
        expect(new Set(questions.map((q) => q.verb.id)).size).toBe(questions.length)
        questions.forEach((q) => expect(allowed).toContain(q.verb))
      }
    }
  })
  it('suma por tiempo y, si se termina antes, solo cuenta lo contestado', () => {
    const r = duelResult('A2', 'normal', [{ tense: 'past', right: 7, asked: 10 }, { tense: 'future', right: 2, asked: 3 }, { tense: 'gerund', right: 0, asked: 0 }], 187_900)
    expect(r).toMatchObject({ right: 9, asked: 13, mode: 'normal' })
    expect(clock(r.ms)).toBe('3:07')
    expect(r.rows).toHaveLength(2)
  })
})

describe('código de duelo', () => {
  const rng = seeded('codigos')
  it('guarda cualquier modo, nivel, combinación de tiempos y cantidad', () => {
    for (const mode of DUEL_MODES) for (const level of LEVELS) for (const size of DUEL_SIZES) for (let mask = 1; mask < 64; mask++) {
      const setup = { mode, level, size, tenses: DUEL_TENSES.filter((_, i) => mask & (1 << i)) }
      const code = makeCode(setup, rng)
      expect(code).toHaveLength(CODE_LENGTH)
      expect(readCode(code)).toEqual(setup)
      expect(readCode(` ${showCode(code).toLowerCase()} `)).toEqual(setup)
    }
  })
  it('el mismo código da las mismas preguntas y otro código, otras', () => {
    const setup = { mode: 'easy' as const, level: 'B1' as const, size: 10, tenses: [...DUEL_TENSES] }
    const [a, b] = [makeCode(setup, seeded('a')), makeCode(setup, seeded('b'))]
    expect(duelFrom(a)).toEqual(duelFrom(showCode(a).toLowerCase()))
    expect(duelFrom(a)).not.toEqual(duelFrom(b))
  })
  it('encuentra el código en la invitación, en el enlace o suelto', () => {
    for (let i = 0; i < 50; i++) {
      const code = makeCode({ mode: 'hard', level: 'B2', size: 50, tenses: ['past', 'gerund'] }, rng)
      const text = `Te reto a un duelo de verbos en inglés. Abre el enlace y acéptalo. Si te pide el código, es ${showCode(code)}.`
      for (const s of [code, showCode(code).toLowerCase(), text, `${text} https://gerardohmx.github.io/verbo-rush/?duelo=${code}`, `https://gerardohmx.github.io/verbo-rush/#/duelo/${code}`]) expect(findCode(s)).toBe(code)
    }
    expect(findCode('Hola, ¿jugamos?')).toBeNull()
  })
  it('detecta una letra cambiada, dos intercambiadas o un código incompleto', () => {
    const code = makeCode({ mode: 'hard', level: 'A2', size: 20, tenses: ['past'] }, rng)
    for (let i = 0; i < CODE_LENGTH; i++) for (const c of '23456789ABCDFGHJKMNPQRSTVWXYZ') {
      if (c !== code[i]) expect(readCode(code.slice(0, i) + c + code.slice(i + 1))).toBeNull()
    }
    for (let i = 0; i < CODE_LENGTH - 1; i++) {
      if (code[i] !== code[i + 1]) expect(readCode(code.slice(0, i) + code[i + 1] + code[i] + code.slice(i + 2))).toBeNull()
    }
    for (const bad of ['', 'ABC', 'IIIIII', code + 'A']) expect(readCode(bad)).toBeNull()
  })
})
