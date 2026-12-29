import type { SpokenForm, Verb } from '../core/types'
import { acceptedForms } from '../core/verbs'

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim()

/**
 * Comprueba si alguna alternativa del reconocedor contiene la forma, un
 * homófono o una variante. No analiza sonidos: solo si se entendió la palabra.
 */
export function understood(verb: Verb, form: SpokenForm, heard: string[]): boolean {
  const targets = [...acceptedForms(verb, form), ...(verb.homophones?.[form] ?? [])].map(clean)
  return heard.some((h) => {
    const words = clean(h).split(' ')
    return targets.some((t) => words.includes(t))
  })
}
