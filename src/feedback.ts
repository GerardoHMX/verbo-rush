/** Sonidos cortos sintetizados y vibración, sin archivos de audio. */
let ctx: AudioContext | null = null
/** Volumen de los botones y de los aciertos, fallos y final. */
const BUTTON = 0.1
const RESULT = 0.16
let lastTone = 0

function tone(freq: number, at: number, length: number, type: OscillatorType, volume = RESULT) {
  if (!ctx) return
  lastTone = performance.now()
  const start = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(volume, start)
  g.gain.exponentialRampToValueAtTime(0.001, start + length)
  o.connect(g).connect(ctx.destination)
  o.start(start)
  o.stop(start + length)
}

/** Toque breve y suave: agudo al entrar o elegir, grave al cerrar. */
export function tap(sound: boolean, kind: 'open' | 'close' = 'open') {
  if (!sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    if (kind === 'open') tone(660, 0, 0.06, 'sine', BUTTON)
    else {
      tone(520, 0, 0.06, 'sine', BUTTON)
      tone(390, 0.05, 0.08, 'sine', BUTTON)
    }
  } catch { /* sin audio */ }
}

/** Nota suave al pasar a la siguiente sección; cada una sube un poco y la última es doble. */
export function chime(sound: boolean, section: number, last: boolean) {
  if (!sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    const f = 523 * 2 ** ((section * 2) / 12)
    tone(f, 0, 0.16, 'sine', BUTTON)
    if (last) tone(f * 1.5, 0.1, 0.24, 'sine', BUTTON)
  } catch { /* sin audio */ }
}

/**
 * Toque para cualquier botón o enlace de la app. Se registra en `document`, después
 * de los demás manejadores: si el botón ya ha sonado por su cuenta, no se repite.
 * `data-quiet` lo desactiva en los botones de escuchar y hablar.
 */
export function tapEverywhere(sound: () => boolean) {
  const onclick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.('button, a, summary, input[type=checkbox]')
    if (!el || el.closest('[data-quiet], [aria-disabled=true]') || performance.now() - lastTone < 60) return
    tap(sound())
  }
  document.addEventListener('click', onclick)
  return () => document.removeEventListener('click', onclick)
}

export function feedback(kind: 'right' | 'wrong' | 'end', sound: boolean, combo = 1) {
  try { navigator.vibrate?.(kind === 'wrong' ? [40, 40, 40] : 20) } catch { /* no disponible */ }
  if (!sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    if (kind === 'right') {
      const f = 520 * 2 ** (Math.min(combo, 8) / 12)
      tone(f, 0, 0.09, 'triangle')
      tone(f * 1.5, 0.07, 0.14, 'triangle')
    } else if (kind === 'wrong') tone(170, 0, 0.2, 'square')
    else [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.22, 'triangle'))
  } catch { /* sin audio */ }
}
