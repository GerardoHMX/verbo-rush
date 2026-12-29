<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte'
  import { app, go, persist } from '../state.svelte'
  import ChoicePanel from '../components/ChoicePanel.svelte'
  import ClozePanel from '../components/ClozePanel.svelte'
  import Icon from '../components/Icon.svelte'
  import MicConsent from '../components/MicConsent.svelte'
  import SayPanel from '../components/SayPanel.svelte'
  import WritePanel from '../components/WritePanel.svelte'
  import { recordAnswer, verbMedal } from '../core/mastery'
  import { listen, type Question } from '../core/questions'
  import { pointsFor } from '../core/scoring'
  import { playToday } from '../core/streak'
  import { afterGame } from '../core/guide'
  import { currentGuide, learnedExplorer } from '../guide.svelte'
  import type { Form, Medal, Verb } from '../core/types'
  import { getVerb, playable, spoken, verbsFor } from '../core/verbs'
  import { today } from '../core/dates'
  import { feedback, tap } from '../feedback'
  import { t } from '../i18n'
  import { MODES, type ModeId } from '../modes'
  import type { Round } from '../modes/types'
  import { micSupported } from '../speech/recognition'
  import { hush, speak, tts } from '../speech/tts.svelte'
  import Result, { type Summary } from './Result.svelte'

  let { modeId, verbId }: { modeId: ModeId; verbId?: string } = $props()
  const profile = app.progress.profile
  const route = profile.route
  // «leccion»: los dos últimos verbos aprendidos. «aprendidos»: todos.
  const lastLesson = untrack(() => verbId === 'leccion')
  const learnedOnly = untrack(() => lastLesson || verbId === 'aprendidos')
  const only = untrack(() => (verbId ? getVerb(verbId) : undefined))
  const home = learnedOnly && route === 'pro' ? 'aprende' : ''
  const known = playable(route, profile.level)
  const from = lastLesson ? learnedExplorer().slice(-2) : learnedOnly ? verbsFor(route).filter((v) => app.progress.learned.includes(v.id)) : undefined
  const pool = learnedOnly ? verbsFor(route) : only && !known.includes(only) ? [...known, only] : known

  let phase = $state<'intro' | 'ask' | 'right' | 'wrong' | 'done'>('ask')
  let q = $state.raw<Question | null>(null)
  let picked = $state('')
  let round: Round
  let limit = $state<number | null>(null)
  let left = $state(0)
  let total = $state<number | null>(null)
  let number = $state(0)
  let combo = $state(0)
  let points = $state(0)
  let correct = 0
  let answered = 0
  let bestCombo = 0
  let missed = new Set<string>()
  let written = new Map<string, Verb>()
  let before = new Map<string, Medal>()
  let active = 0
  let noMic = false
  let summary = $state.raw<Summary | null>(null)
  let wait: ReturnType<typeof setTimeout>

  const medalOf = (id: string) => verbMedal(app.progress.verbs[id], route)

  function close() {
    tap(profile.sound, 'close')
    go(home)
  }

  function start() {
    if (from && !from.length) return go(home)
    // El reto diario se juega una vez al día.
    if (modeId === 'daily' && app.progress.daily.some((d) => d.date === today() && d.route === route)) return go('')
    before = new Map(pool.map((v) => [v.id, medalOf(v.id)]))
    combo = points = number = correct = answered = bestCombo = active = 0
    missed = new Set()
    written = new Map()
    summary = null
    round = MODES[modeId].start({
      route, level: profile.level, pool, from, progress: app.progress.verbs, day: today(), rng: Math.random,
      mic: profile.mic && micSupported && !noMic, clock: profile.clock, only,
    })
    limit = round.seconds
    left = limit ?? 0
    advance()
  }

  function advance() {
    clearTimeout(wait)
    if (limit !== null && left <= 0) return finish()
    q = round.next()
    if (!q) return finish()
    // Si el permiso se deniega a mitad de partida, el resto se juega escuchando.
    if (q.kind === 'say' && noMic) q = listen(q.verb, q.form, pool, Math.random)
    if (q.kind === 'listen' && tts.status === 'none') return advance()
    total = round.total()
    number++
    picked = ''
    phase = 'ask'
    if (q.kind === 'listen') speak(spoken(q.verb, q.form))
  }

  function record(id: string, form: Form, ok: boolean) {
    const verb = (app.progress.verbs[id] ??= {})
    verb[form] = recordAnswer(verb[form], ok, today())
    persist()
  }

  function answer(value: string) {
    if (phase !== 'ask' || !q || q.kind === 'say' || q.kind === 'write') return
    picked = value
    const ok = value === q.answer
    // Escuchar y elegir no demuestra que se recuerde la forma: solo da puntos.
    if (q.kind !== 'listen') record(q.verb.id, q.form, ok)
    settle(ok, false)
  }

  function wrote(ok: boolean, text: string) {
    if (phase !== 'ask' || q?.kind !== 'write') return
    picked = text
    written.set(q.verb.id, q.verb)
    record(q.verb.id, 'meaning', ok)
    settle(ok, false)
    if (profile.sound) speak(spoken(q.verb, 'base'))
  }

  function settle(ok: boolean, voice: boolean) {
    if (!q) return
    answered++
    round.report(q, ok)
    if (ok) {
      correct++
      combo++
      bestCombo = Math.max(bestCombo, combo)
      points += pointsFor(combo, voice)
      phase = 'right'
      if (profile.sound && q.kind === 'choice') speak(spoken(q.verb, q.form))
      if (profile.sound && q.kind === 'cloze') speak(q.verb.speakAs?.[q.form as 'past' | 'participle'] ?? q.answer)
      // Al escribir no se avanza solo, para poder escuchar la palabra.
      if (q.kind !== 'write') wait = setTimeout(advance, voice ? 1100 : q.kind === 'cloze' ? 1500 : limit ? 550 : 850)
    } else {
      combo = 0
      missed.add(q.verb.id)
      phase = 'wrong'
    }
    feedback(ok ? 'right' : 'wrong', profile.sound, combo)
  }

  function said(ok: boolean) {
    if (!q || q.kind !== 'say' || phase !== 'ask') return
    // Un fallo del reconocedor nunca penaliza.
    if (!ok) return advance()
    if (!q.showWord && q.form !== 'base') record(q.verb.id, q.form, true)
    settle(true, true)
  }

  function denied() {
    noMic = true
    if (q?.kind !== 'say') return
    if (modeId !== 'voice' || tts.status === 'none') return advance()
    q = listen(q.verb, q.form, pool, Math.random)
    speak(spoken(q.verb, q.form))
  }

  function finish() {
    clearTimeout(wait)
    const p = app.progress
    let record = false
    let restMinutes = 0
    if (answered > 0) {
      const day = today()
      p.streak = playToday(p.streak, day)
      const key = `${modeId}:${route}`
      const score = modeId === 'timed' || modeId === 'quiz' ? correct : points
      if (modeId !== 'daily' && !only && !learnedOnly && (modeId !== 'timed' || limit !== null) && score > (p.records[key] ?? 0)) {
        record = p.records[key] !== undefined
        p.records[key] = score
      }
      if (modeId === 'daily') p.daily = [...p.daily.slice(-59), { date: day, route, points, correct, total: answered }]
      const time = p.playtime.date === day ? p.playtime : { date: day, seconds: 0, notices: 0 }
      const seconds = time.seconds + Math.round(active)
      const due = Math.floor(seconds / 900)
      if (due > time.notices) restMinutes = Math.floor(seconds / 60)
      p.playtime = { date: day, seconds, notices: Math.max(due, time.notices) }
      persist()
    }
    let next: Summary['next']
    if (route === 'explorer') {
      const step = currentGuide()!.step
      p.guide = afterGame(step, modeId)
      persist()
      const now = currentGuide()!
      if (now.step !== step) next = { step: now.step, path: now.path }
    }
    summary = {
      next,
      points, correct, answered, bestCombo, record, restMinutes, quiz: modeId === 'quiz', words: [...written.values()],
      up: pool.filter((v) => medalOf(v.id) !== before.get(v.id)).map((v) => ({ verb: v, medal: medalOf(v.id) })),
      review: pool.filter((v) => missed.has(v.id)),
    }
    feedback('end', profile.sound)
    phase = 'done'
  }

  onMount(() => {
    if (modeId === 'voice' && !(profile.mic && micSupported)) phase = 'intro'
    else start()
    let then = performance.now()
    const tick = setInterval(() => {
      const now = performance.now()
      // Con la pantalla bloqueada los temporizadores se retrasan: no se descuenta de golpe.
      const step = Math.min((now - then) / 1000, 0.5)
      then = now
      if (document.hidden || phase === 'intro' || phase === 'done') return
      active += step
      // El reloj se para al fallar, para poder leer la respuesta.
      if (limit !== null && phase !== 'wrong') {
        left = Math.max(0, left - step)
        // Si se agota justo tras un acierto, `advance` cierra la partida.
        if (left <= 0 && phase === 'ask') finish()
      }
    }, 100)
    return () => clearInterval(tick)
  })
  onDestroy(() => { clearTimeout(wait); hush() })
</script>

{#if phase === 'done' && summary}
  <Result {summary} onend={close} again={modeId === 'daily' ? undefined : start} />
{:else if phase === 'intro'}
  <main class="page intro">
    <button class="iconbtn" aria-label={t('play.exit')} onclick={close}><Icon name="close" /></button>
    <h1>{t('voice.introTitle')}</h1>
    {#if micSupported}<MicConsent onenable={start} />{:else}<p>{t('voice.unsupported')}</p>{/if}
    {#if tts.status !== 'none'}
      <button class={['btn cut', { soft: micSupported }]} onclick={start}>{t('mic.without')}</button>
    {:else}
      <p>{t('voice.noAudio')}</p>
      <button class="btn soft cut" onclick={() => go('jugar/trio')}>{t('voice.playTrio')}</button>
    {/if}
  </main>
{:else if q}
  <main class="game">
    <header>
      <button class="iconbtn" aria-label={t('play.exit')} onclick={close}><Icon name="close" /></button>
      <div class="mid">
        {#if limit !== null}<span class="big">{Math.ceil(left)}</span><span class="muted">{t('play.seconds')}</span>
        {:else}<span class="big">{points}</span><span class="muted">{t('play.points')}</span>{/if}
      </div>
      <div class="combo"><span class="big">x{combo}</span><span class="muted">{t('play.combo')}</span></div>
    </header>
    <div class="bar" role="img" aria-label={limit === null ? t('play.progress', { n: number, total: total ?? number }) : `${Math.ceil(left)} ${t('play.seconds')}`}>
      <div style="width: {limit !== null ? (left / limit) * 100 : ((number - 1) / (total || 1)) * 100}%"></div>
    </div>
    {#if q.kind === 'say'}
      {#key number}<SayPanel {q} {route} bonus={modeId !== 'voice'} ok={phase === 'right'} ondone={said} ondenied={denied} />{/key}
    {:else if q.kind === 'write'}
      <WritePanel {q} {number} {route} {picked} phase={phase as 'ask' | 'right' | 'wrong'} onanswer={wrote} onnext={advance} />
    {:else if q.kind === 'cloze'}
      <ClozePanel {q} {route} {picked} phase={phase as 'ask' | 'right' | 'wrong'} onpick={answer} onnext={advance} />
    {:else}
      <ChoicePanel {q} {route} {picked} phase={phase as 'ask' | 'right' | 'wrong'} slots={modeId !== 'timed'} onpick={answer} onnext={advance} />
    {/if}
  </main>
{/if}

<style>
  .game { min-height: 100dvh; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; padding: calc(16px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)); gap: 14px; }
  header { display: grid; grid-template-columns: 64px 1fr 64px; align-items: start; }
  .mid { display: grid; justify-items: center; font-size: var(--t1); }
  .mid .big { font-size: clamp(60px, 11dvh, 104px); line-height: .85; font-variant-numeric: tabular-nums; }
  .combo { display: grid; justify-items: end; font-size: var(--t1); }
  .combo .big { font-size: 38px; }
  .bar { height: 8px; background: var(--card); flex: none; }
  .bar div { height: 8px; background: var(--ink); }
  /* Teclado abierto en el móvil: se compacta la cabecera. */
  @media (max-height: 460px) and (orientation: portrait), (max-height: 460px) and (max-width: 699px) {
    .game { gap: 8px; padding-top: calc(8px + env(safe-area-inset-top)); padding-bottom: 8px; }
    .mid .big { font-size: clamp(42px, 11.5vw, 60px); } .combo .big { font-size: clamp(32px, 9.4vw, 44px); }
  }
  .intro { max-width: 560px; }
</style>
