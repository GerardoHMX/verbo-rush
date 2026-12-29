/** Sonidos cortos sintetizados y vibración, sin archivos de audio. */
let ctx: AudioContext | null = null

function tone(freq: number, at: number, length: number, type: OscillatorType, volume = 0.12) {
  if (!ctx) return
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
    if (kind === 'open') tone(660, 0, 0.06, 'sine', 0.05)
    else {
      tone(520, 0, 0.06, 'sine', 0.05)
      tone(390, 0.05, 0.08, 'sine', 0.05)
    }
  } catch { /* sin audio */ }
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
