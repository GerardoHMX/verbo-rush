import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { choice, cloze, listen, type ClozeForm } from '../src/core/questions'
import { seeded } from '../src/core/random'
import type { Form, Route } from '../src/core/types'
import { acceptedForms, conjugate, exampleFor, formsOf, getVerb, LEVELS, playable, VERBS, verbsFor } from '../src/core/verbs'
import { checkWritten, oneSlip } from '../src/core/written'
import { understood } from '../src/speech/match'

const has = (s: string, w: string) => new RegExp(`\\b${w}\\b`, 'i').test(s)

describe('contenido', () => {
  it('tiene ids únicos, al menos 206 irregulares y 205 regulares, 24 de Explorador y todos los niveles', () => {
    expect(new Set(VERBS.map((v) => v.id)).size).toBe(VERBS.length)
    expect(VERBS.filter((v) => v.type === 'irregular').length).toBeGreaterThanOrEqual(206)
    expect(VERBS.filter((v) => v.type === 'regular').length).toBeGreaterThanOrEqual(205)
    expect(verbsFor('explorer')).toHaveLength(24)
    expect(LEVELS.map((l) => playable('pro', l).length)).toEqual(LEVELS.map((_, i) => VERBS.filter((v) => LEVELS.indexOf(v.level) <= i).length))
    LEVELS.forEach((l) => expect(VERBS.filter((v) => v.level === l).length).toBeGreaterThan(20))
    expect(playable('explorer', 'A1')).toHaveLength(24)
  })
  it.each(VERBS.map((v) => [v.id, v] as const))('%s: ejemplos con su forma y dibujo existente', (_, v) => {
    for (const f of ['third', 'past', 'participle'] as Form[]) {
      const ex = exampleFor(v, f)
      expect(formsOf(v, f).some((w) => has(ex.en, w))).toBe(true)
      expect(ex.es).toBeTruthy()
    }
    if (v.routes.includes('explorer')) expect(v.drawing).toBeTruthy()
    if (v.drawing) expect(existsSync(`public/emoji/${v.drawing}.svg`)).toBe(true)
  })
  it('conjuga be con sus formas propias', () => {
    const rows = conjugate(getVerb('be')!, 'pro')
    expect(rows[0]).toMatchObject({ i: 'I am', he: 'she is' })
    expect(rows[1]).toMatchObject({ i: 'I was', he: 'they were' })
  })
})

describe('opciones', () => {
  const cases = (['explorer', 'pro'] as Route[]).flatMap((r) =>
    verbsFor(r).flatMap((v) => (['past', 'participle', 'third', 'meaning'] as Form[]).map((f) => [r, v, f] as const)))
  it('siempre hay cuatro distintas y una sola válida', () => {
    for (const [r, v, f] of cases) {
      const q = choice({ verb: v.id, form: f }, verbsFor(r), seeded(v.id + f))
      expect(new Set(q.options).size).toBe(4)
      expect(q.options).toContain(q.answer)
      const wrong = q.options.filter((o) => o !== q.answer)
      wrong.forEach((o) => expect(acceptedForms(v, f)).not.toContain(o))
      if (f === 'meaning') wrong.forEach((o) => o.split(', ').forEach((t) => expect(v.translation).not.toContain(t)))
    }
  })
  it('Quiz: tres opciones y ninguna falsa que también encaje', () => {
    for (const v of VERBS) for (const f of ['third', 'past', 'participle'] as ClozeForm[]) for (let s = 0; s < 12; s++) {
      const q = cloze(v, f, seeded(`${v.id}${f}${s}`))
      expect(q.before + q.answer + q.after).toBe(exampleFor(v, f).en)
      expect(new Set(q.options).size).toBe(3)
      expect(q.options).toContain(q.answer)
      const wrong = q.options.filter((o) => o !== q.answer)
      // «He cut the bread» y «She played football» también son correctas.
      if (f === 'third') wrong.forEach((o) => expect(v.past).not.toContain(o))
      if (f === 'past' && /^(I|We|They)\b/.test(q.before)) expect(wrong).not.toContain(v.base)
      if (f === 'past' && /^(He|She|It)\b/.test(q.before)) expect(wrong).not.toContain(v.thirdPerson)
      if (v.id !== 'be') wrong.forEach((o) => expect(acceptedForms(v, f)).not.toContain(o))
    }
    const team = cloze(getVerb('win')!, 'past', seeded('x')).options
    expect(team).not.toContain('win')
    expect(team).not.toContain('wins')
  })
  it('al escuchar, ninguna otra opción suena igual', () => {
    for (const v of VERBS) for (const f of ['base', 'past', 'participle'] as const) {
      const q = listen(v, f, VERBS, seeded(v.id + f))
      expect(new Set(q.options).size).toBe(4)
      const same = (['base', 'past', 'participle'] as const).filter((k) => v.ipa[k] === v.ipa[f]).map((k) => v[k]).flat()
        .concat(VERBS.filter((o) => o.ipa[f] === v.ipa[f]).flatMap((o) => o[f]))
      q.options.filter((o) => o !== q.answer).forEach((o) => expect(same).not.toContain(o))
    }
  })
})

describe('reconocimiento de voz', () => {
  const ok = (id: string, f: 'base' | 'past' | 'participle', ...h: string[]) => understood(getVerb(id)!, f, h)
  it('acepta homófonos, variantes y frases', () => {
    expect(ok('eat', 'past', 'eight')).toBe(true)
    expect(ok('read', 'past', 'red')).toBe(true)
    expect(ok('read', 'past', 'Read')).toBe(true)
    expect(ok('learn', 'past', 'learned')).toBe(true)
    expect(ok('get', 'participle', 'gotten')).toBe(true)
    expect(ok('sing', 'past', 'song', 'I sang.')).toBe(true)
  })
  it('no confunde palabras parecidas', () => {
    expect(ok('sing', 'past', 'sung', 'singing')).toBe(false)
    expect(ok('eat', 'base', 'eating')).toBe(false)
  })
})

describe('respuestas escritas', () => {
  const check = (id: string, text: string) => checkWritten(getVerb(id)!, text)
  it('acepta mayúsculas, espacios, «to» y -ize', () => {
    expect(['eat', ' Eat ', 'to eat', 'EAT'].map((x) => check('eat', x))).toEqual(Array(4).fill('right'))
    expect(check('apologise', 'apologize')).toBe('right')
  })
  it('un verbo con el mismo significado no es un fallo', () => {
    expect(check('do', 'make')).toBe('synonym')
    expect(check('see', 'watch')).toBe('synonym')
    expect(check('eat', 'drink')).toBe('wrong')
  })
  it('distingue un despiste de un error, y otro verbo nunca es un despiste', () => {
    expect(['wrte', 'wrtie', 'writte', 'wrige'].map((x) => check('write', x))).toEqual(Array(4).fill('almost'))
    expect(['', 'w', 'escribir', 'wrote'].map((x) => check('write', x))).toEqual(['wrong', 'wrong', 'wrong', 'almost'])
    expect(check('sing', 'sink')).toBe('wrong')
    expect(oneSlip('abc', 'abc')).toBe(false)
  })
})
