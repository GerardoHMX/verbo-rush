import type { Item } from './session'
import { shuffle, type Rng } from './random'
import type { Form, SpokenForm, Verb } from './types'
import { acceptedForms, getVerb, label } from './verbs'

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
export type Question = ChoiceQuestion | SayQuestion | ListenQuestion

/** Error típico: tratar el verbo como regular sin reglas de ortografía. */
export const naivePast = (base: string) => (base.endsWith('e') ? `${base}d` : `${base}ed`)

export function choice(item: Item, pool: Verb[], rng: Rng): ChoiceQuestion {
  const verb = getVerb(item.verb)!
  const { form } = item
  const answer = label(verb, form)
  const valid = new Set([...acceptedForms(verb, form), answer])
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

export function listen(verb: Verb, form: SpokenForm, pool: Verb[], rng: Rng): ListenQuestion {
  const answer = label(verb, form)
  const sound = verb.ipa[form]
  const candidates = [
    ...(['base', 'past', 'participle'] as const).filter((f) => verb.ipa[f] !== sound).map((f) => label(verb, f)),
    ...shuffle(pool.filter((v) => v.id !== verb.id), rng).map((v) => label(v, form)),
  ]
  const options = [...new Set(candidates)].filter((o) => o !== answer).slice(0, 3)
  return { kind: 'listen', verb, form, answer, options: shuffle([answer, ...options], rng) }
}

export const isCorrect = (q: ChoiceQuestion | ListenQuestion, picked: string) => picked === q.answer
