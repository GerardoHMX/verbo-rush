import es from '../content/i18n/es.json'

export type Key = keyof typeof es
// Para añadir un idioma: otro archivo con las mismas claves y elegirlo aquí.
const texts: Record<Key, string> = es

export function t(key: Key, params: Record<string, string | number> = {}): string {
  return texts[key].replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? ''))
}
