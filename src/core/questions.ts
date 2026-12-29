import type { Item } from './session'
import { shuffle, type Rng } from './random'
import type { Form, SpokenForm, Verb } from './types'
import { acceptedForms, exampleFor, formsOf, getVerb, label } from './verbs'

export interface ChoiceQuestion {
  kind: 'choice'
  verb: Verb
  form: Form
  options: string[]
  answer: string
}
export interface SayQuestion {
  kind: 'say'
  verb: Verb
  form: SpokenForm
  /** Si es falso, el jugador tiene que recordar la forma. */
  showWord: boolean
}
/** Alternativa sin micrófono: escuchar y elegir. */
export interface ListenQuestion {
  kind: 'listen'
  verb: Verb
  form: SpokenForm
  options: string[]
  answer: string
}
/** Oración con un hueco y tres opciones del mismo verbo. */
export interface ClozeQuestion {
  kind: 'cloze'
  verb: Verb
  form: ClozeForm
  before: string
  after: string
  es: string
  options: string[]
  answer: string
}
export type ClozeForm = 'third' | 'past' | 'participle'
/** Se ve el significado y se escribe el verbo en inglés. */
export interface WriteQuestion {
  kind: 'write'
  verb: Verb
  form: 'meaning'
  /** Repaso del mismo verbo: sin la primera letra. */
  bare?: boolean
}
export type Question = ChoiceQuestion | SayQuestion | ListenQuestion | ClozeQuestion | WriteQuestion

/** Error típico: tratar el verbo como regular sin reglas de ortografía. */
export const naivePast = (base: string) => (base.endsWith('e') ? `${base}d` : `${base}ed`)
/** Otro error típico, para verbos con pocas formas distintas (quit, broadcast). */
export const naiveParticiple = (base: string) => (base.endsWith('e') ? `${base}n` : `${base}en`)

export function choice(item: Item, pool: Verb[], rng: Rng): ChoiceQuestion {
  const verb = getVerb(item.verb)!
  const { form } = item
  const answer = label(verb, form)
  const valid = new Set([...acceptedForms(verb, form), answer, ...(verb.avoid ?? [])])
  const others = shuffle(pool.filter((v) => v.id !== verb.id), rng)
  const samePattern = [...others.filter((v) => v.pattern === verb.pattern), ...others]
  let own: string[]
  if (form === 'meaning') {
    own = others.filter((v) => !v.translation.some((t) => verb.translation.includes(t))).map((v) => label(v, 'meaning'))
  } else {
    const forms: Record<string, string> = {
      base: verb.base, past: label(verb, 'past'), participle: label(verb, 'participle'),
      third: verb.thirdPerson, gerund: verb.gerund, naive: naivePast(verb.base),
    }
    const order = form === 'past' ? ['participle', 'naive', 'base', 'gerund', 'third']
      : form === 'participle' ? ['past', 'naive', 'gerund', 'base', 'third']
      : ['base', 'gerund', 'past', 'participle']
    own = [...order.map((k) => forms[k]), ...samePattern.map((v) => label(v, form))]
  }
  const options = [...new Set(own)].filter((o) => !valid.has(o)).slice(0, 3)
  return { kind: 'choice', verb, form, answer, options: shuffle([answer, ...options], rng) }
}

export function cloze(verb: Verb, form: ClozeForm, rng: Rng): ClozeQuestion {
  const example = exampleFor(verb, form)
  const found = formsOf(verb, form)
    .map((w) => new RegExp(`\\b${w}\\b`).exec(example.en))
    .find((m) => m !== null)!
  const answer = found[0]
  const subject = example.subject ?? (/^(I|We|You|They)\b/.test(example.en) ? 'plural' : 'singular')
  // Se descarta todo lo que también daría una oración correcta en otro tiempo.
  const valid = new Set([answer, ...(verb.avoid ?? []), ...acceptedForms(verb, form).filter((w) => verb.id !== 'be' || w === answer)])
  if (form !== 'participle') {
    if (form === 'third') verb.past.forEach((w) => valid.add(w))
    if (subject !== 'singular') valid.add(verb.base)
    if (subject !== 'plural') valid.add(verb.thirdPerson)
  }
  const near = [verb.base, verb.thirdPerson, verb.gerund, ...verb.past, ...verb.participle]
  const wrong = [...new Set([...shuffle(near, rng), naivePast(verb.base), naiveParticiple(verb.base)])].filter((w) => !valid.has(w)).slice(0, 2)
  return {
    kind: 'cloze', verb, form, answer, es: example.es,
    before: example.en.slice(0, found.index), after: example.en.slice(found.index + answer.length),
    options: shuffle([answer, ...wrong], rng),
  }
}

export function listen(verb: Verb, form: SpokenForm, pool: Verb[], rng: Rng): ListenQuestion {
  const answer = label(verb, form)
  const sound = verb.ipa[form]
  const candidates = [
    ...(['base', 'past', 'participle'] as const).filter((f) => verb.ipa[f] !== sound).map((f) => label(verb, f)),
    ...shuffle(pool.filter((v) => v.id !== verb.id && v.ipa[form] !== sound), rng).map((v) => label(v, form)),
  ]
  const options = [...new Set(candidates)].filter((o) => o !== answer).slice(0, 3)
  return { kind: 'listen', verb, form, answer, options: shuffle([answer, ...options], rng) }
}
