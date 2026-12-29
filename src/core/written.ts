import type { Verb } from './types'
import { VERBS } from './verbs'

export type Written = 'right' | 'synonym' | 'almost' | 'wrong'

/** Sin mayúsculas ni «to», y con -ize igualado a la grafía británica -ise. */
const clean = (s: string) => s.toLowerCase().trim().replace(/^to\s+/, '').replace(/[^a-z]/g, '').replace(/ize$/, 'ise')

/** ¿Se arregla cambiando, quitando, añadiendo o intercambiando una sola letra? */
export function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

export function checkWritten(verb: Verb, text: string): Written {
  const typed = clean(text)
  if (typed === verb.base) return 'right'
  // «hacer» es do y make: el otro verbo no es un error, pero no es el que se pide.
  const other = VERBS.find((v) => v.base === typed)
  if (other) return other.translation.some((t) => verb.translation.includes(t)) ? 'synonym' : 'wrong'
  return typed.length > 1 && oneSlip(typed, verb.base) ? 'almost' : 'wrong'
}
