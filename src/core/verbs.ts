import data from '../../content/verbs.json'
import type { Example, Family, Form, Level, Route, SpokenForm, Verb } from './types'

export const VERBS = data as Verb[]
const byId = new Map(VERBS.map((v) => [v.id, v]))
export const getVerb = (id: string) => byId.get(id)
export const verbsFor = (route: Route) => VERBS.filter((v) => v.routes.includes(route))

export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1']
export const levelRank = (v: Verb) => LEVELS.indexOf(v.level)

/** Verbos con los que se juega: en Pro, hasta el nivel elegido. */
export const playable = (route: Route, level: Level) =>
  verbsFor(route).filter((v) => route === 'explorer' || levelRank(v) <= LEVELS.indexOf(level))

/** Formas que se enseñan. */
export function formsOf(v: Verb, form: Form | 'base'): string[] {
  if (form === 'base') return [v.base]
  if (form === 'third') return [v.thirdPerson]
  if (form === 'meaning') return v.translation
  return v[form]
}

/** Formas que se dan por buenas, variantes incluidas. */
export function acceptedForms(v: Verb, form: Form | 'base'): string[] {
  const extra = form === 'past' || form === 'participle' ? (v.variants?.[form] ?? []) : []
  return [...formsOf(v, form), ...extra]
}

export const label = (v: Verb, form: Form | 'base') => formsOf(v, form).join(form === 'meaning' ? ', ' : ' / ')

/** Lo que debe leer la voz para que suene bien. */
export function spoken(v: Verb, form: Form | 'base'): string {
  if (form === 'meaning') return v.base
  if (form === 'third') return v.thirdPerson
  return v.speakAs?.[form as SpokenForm] ?? formsOf(v, form).join(', ')
}

export const familyOf = (form: Form | 'base'): Family =>
  form === 'past' ? 'past' : form === 'participle' ? 'perfect' : 'present'

export function exampleFor(v: Verb, form: Form): Example {
  const tense = form === 'past' ? 'past-simple' : form === 'participle' ? 'present-perfect' : 'present-simple'
  return v.examples.find((e) => e.tense === tense)!
}

export interface TenseRow { key: string; family: Family; i: string; he: string }

export function conjugate(v: Verb, route: Route): TenseRow[] {
  const be = v.id === 'be'
  const past = v.past[0]
  const pp = v.participle[0]
  const rows: (TenseRow | false)[] = [
    { key: 'presentSimple', family: 'present', i: be ? 'I am' : `I ${v.base}`, he: `she ${v.thirdPerson}` },
    !v.stative && { key: 'presentContinuous', family: 'present', i: `I am ${v.gerund}`, he: `she is ${v.gerund}` },
    { key: 'pastSimple', family: 'past', i: `I ${past}`, he: be ? 'they were' : `she ${past}` },
    !v.stative && route === 'pro' && { key: 'pastContinuous', family: 'past', i: `I was ${v.gerund}`, he: `they were ${v.gerund}` },
    { key: 'goingTo', family: 'future', i: `I am going to ${v.base}`, he: `she is going to ${v.base}` },
    route === 'pro' && { key: 'will', family: 'future', i: `I will ${v.base}`, he: `she will ${v.base}` },
    route === 'pro' && { key: 'presentPerfect', family: 'perfect', i: `I have ${pp}`, he: `she has ${pp}` },
    route === 'pro' && { key: 'pastPerfect', family: 'perfect', i: `I had ${pp}`, he: `she had ${pp}` },
    route === 'pro' && { key: 'conditional', family: 'conditional', i: `I would ${v.base}`, he: `she would ${v.base}` },
  ]
  return rows.filter((r): r is TenseRow => !!r)
}
