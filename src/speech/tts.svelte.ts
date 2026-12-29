export type VoiceStatus = 'british' | 'other' | 'none'

const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis
let voice: SpeechSynthesisVoice | null = null
export const tts = $state<{ status: VoiceStatus }>({ status: 'none' })

const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()

export function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  // Las voces del dispositivo funcionan sin conexión.
  const sorted = [...voices].sort((a, b) => Number(b.localService) - Number(a.localService))
  return sorted.find((v) => lang(v) === 'en-gb') ?? sorted.find((v) => lang(v).startsWith('en')) ?? null
}

function refresh() {
  voice = pickVoice(synth?.getVoices() ?? [])
  tts.status = !voice ? 'none' : lang(voice) === 'en-gb' ? 'british' : 'other'
}

refresh()
synth?.addEventListener?.('voiceschanged', refresh)

export function speak(text: string) {
  if (!synth || !voice) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.voice = voice
  u.lang = voice.lang
  u.rate = 0.9
  synth.speak(u)
  return u
}

/** Lee y avisa al terminar. Si la voz falla o no avisa, sigue a los 2,5 segundos. */
export function speakAndWait(text: string): Promise<void> {
  if (!synth || !voice) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => { clearTimeout(limit); resolve() }
    const limit = setTimeout(done, 2500)
    const u = speak(text)
    if (u) u.onend = u.onerror = done
    else done()
  })
}

export const hush = () => synth?.cancel()
