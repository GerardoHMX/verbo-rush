interface Recognizer extends EventTarget {
  lang: string
  maxAlternatives: number
  interimResults: boolean
  start(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
type Ctor = new () => Recognizer
const w = globalThis as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }
const Impl = w.SpeechRecognition ?? w.webkitSpeechRecognition

export const micSupported = !!Impl && globalThis.isSecureContext

export type Heard = { heard: string[] } | { error: 'denied' | 'failed' }

/** Escucha una sola vez. `cancel` corta la escucha sin resultado. */
export function hear(): { result: Promise<Heard>; cancel(): void } {
  if (!Impl) return { result: Promise.resolve({ error: 'failed' }), cancel() {} }
  const r = new Impl()
  r.lang = 'en-GB'
  r.maxAlternatives = 5
  r.interimResults = false
  let timer: ReturnType<typeof setTimeout>
  const result = new Promise<Heard>((done) => {
    r.onresult = (e) => done({ heard: Array.from(e.results[0], (a) => a.transcript) })
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') done({ error: 'denied' })
      else if (e.error === 'no-speech' || e.error === 'aborted') done({ heard: [] })
      else done({ error: 'failed' })
    }
    r.onend = () => done({ heard: [] })
    // Algunos navegadores nunca avisan de que han terminado.
    timer = setTimeout(() => { r.abort(); done({ heard: [] }) }, 8000)
    try { r.start() } catch { done({ error: 'failed' }) }
  }).finally(() => clearTimeout(timer))
  return { result, cancel: () => r.abort() }
}
