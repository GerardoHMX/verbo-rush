export const MAX_COMBO = 5
export const VOICE_BONUS = 20

/** `combo` incluye el acierto actual. */
export const pointsFor = (combo: number, voice = false) =>
  10 * Math.min(Math.max(combo, 1), MAX_COMBO) + (voice ? VOICE_BONUS : 0)
