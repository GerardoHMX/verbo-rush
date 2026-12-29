import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { choice, listen } from '../src/core/questions'
import { seeded } from '../src/core/random'
import type { Form, Route } from '../src/core/types'
import { acceptedForms, conjugate, exampleFor, formsOf, getVerb, VERBS, verbsFor } from '../src/core/verbs'
import { understood } from '../src/speech/match'

const has = (s: string, w: string) => new RegExp(`\\b${w}\\b`, 'i').test(s)

describe('contenido', () => {
  it('tiene 40 verbos únicos, 32 irregulares y 24 de Explorador', () => {
    expect(new Set(VERBS.map((v) => v.id)).size).toBe(40)
    expect(VERBS.filter((v) => v.type === 'irregular')).toHaveLength(32)
    expect(verbsFor('explorer')).toHaveLength(24)
    expect(verbsFor('pro')).toHaveLength(40)
  })
  it.each(VERBS.map((v) => [v.id, v] as const))('%s: ejemplos con su forma y dibujo existente', (_, v) => {
    for (const f of ['third', 'past', 'participle'] as Form[]) {
      const ex = exampleFor(v, f)
      expect(formsOf(v, f).some((w) => has(ex.en, w))).toBe(true)
      expect(ex.es).toBeTruthy()
    }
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
  it('al escuchar, ninguna otra opción suena igual', () => {
    for (const v of VERBS) for (const f of ['base', 'past', 'participle'] as const) {
      const q = listen(v, f, VERBS, seeded(v.id + f))
      expect(new Set(q.options).size).toBe(4)
      const same = (['base', 'past', 'participle'] as const).filter((k) => v.ipa[k] === v.ipa[f]).map((k) => v[k]).flat()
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
