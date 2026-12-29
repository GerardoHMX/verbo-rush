import { createDuel, DUEL_MODES, DUEL_SIZES, DUEL_TENSES, type DuelMode, type DuelRound, type DuelTense } from './duel'
import { seeded, type Rng } from './random'
import type { Level } from './types'
import { LEVELS, VERBS } from './verbs'

export interface DuelSetup { mode: DuelMode; level: Level; tenses: DuelTense[]; size: number }

/** Sin letras ni números que se confundan. Son 29, primo: la letra de control detecta cualquier cambio o intercambio de letras. */
const ALPHABET = '23456789ABCDFGHJKMNPQRSTVWXYZ'
const BASE = ALPHABET.length
export const CODE_LENGTH = 6
const DIGITS = CODE_LENGTH - 1
const MASKS = 2 ** DUEL_TENSES.length - 1
const SETUPS = LEVELS.length * MASKS * DUEL_SIZES.length * DUEL_MODES.length
const SEEDS = Math.floor(BASE ** DIGITS / SETUPS)

/** Huella de los verbos: con otra versión del contenido saldrían otras preguntas, y el código no vale. */
const VERSION = [...JSON.stringify(VERBS)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1_000_003, 7) % BASE

const control = (digits: number[]) => digits.reduce((sum, d, i) => sum + d * (i + 2), VERSION) % BASE

export function makeCode({ mode, level, tenses, size }: DuelSetup, rng: Rng): string {
  const mask = DUEL_TENSES.reduce((m, x, i) => m + (tenses.includes(x) ? 2 ** i : 0), 0)
  const sized = (LEVELS.indexOf(level) * MASKS + mask - 1) * DUEL_SIZES.length + DUEL_SIZES.findIndex((n) => n === size)
  const setup = sized * DUEL_MODES.length + DUEL_MODES.indexOf(mode)
  let value = Math.floor(rng() * SEEDS) * SETUPS + setup
  const digits = Array.from({ length: DIGITS }, () => {
    const d = value % BASE
    value = Math.floor(value / BASE)
    return d
  })
  return [...digits, control(digits)].map((d) => ALPHABET[d]).join('')
}

/** Admite minúsculas, espacios y guiones. */
export const cleanCode = (text: string) => text.toUpperCase().replace(/[^0-9A-Z]/g, '')
export const showCode = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`

/** `null` si está mal escrito o es de otra versión de la app. */
export function readCode(text: string): DuelSetup | null {
  const digits = [...cleanCode(text)].map((c) => ALPHABET.indexOf(c))
  if (digits.length !== CODE_LENGTH || digits.includes(-1)) return null
  if (digits.pop() !== control(digits)) return null
  const value = digits.reduceRight((n, d) => n * BASE + d, 0)
  if (value >= SEEDS * SETUPS) return null
  const setup = value % SETUPS
  const sized = Math.floor(setup / DUEL_MODES.length)
  const rest = Math.floor(sized / DUEL_SIZES.length)
  const mask = (rest % MASKS) + 1
  return {
    mode: DUEL_MODES[setup % DUEL_MODES.length],
    level: LEVELS[Math.floor(rest / MASKS)],
    tenses: DUEL_TENSES.filter((_, i) => Math.floor(mask / 2 ** i) % 2),
    size: DUEL_SIZES[sized % DUEL_SIZES.length],
  }
}

/** Busca un código válido en un texto pegado: la invitación entera, el enlace o el código solo. */
export function findCode(text: string): string | null {
  for (const pattern of [/duelo[=/]([0-9a-z]{6})/gi, /\b([0-9a-z]{3}[-\s][0-9a-z]{3})\b/gi, /\b([0-9a-z]{6})\b/gi]) {
    for (const [, found] of text.matchAll(pattern)) if (readCode(found)) return cleanCode(found)
  }
  return null
}

/** El mismo código da siempre las mismas preguntas, con las opciones en el mismo orden. */
export function duelFrom(code: string): DuelRound[] {
  const { level, tenses, size } = readCode(code)!
  return createDuel(level, tenses, size, seeded(cleanCode(code)))
}
