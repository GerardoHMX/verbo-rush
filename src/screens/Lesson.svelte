<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import ChoicePanel from '../components/ChoicePanel.svelte'
  import ClozePanel from '../components/ClozePanel.svelte'
  import ConjugatePanel from '../components/ConjugatePanel.svelte'
  import Drawing from '../components/Drawing.svelte'
  import Icon from '../components/Icon.svelte'
  import PracticeModes from '../components/PracticeModes.svelte'
  import TenseTables from '../components/TenseTables.svelte'
  import WritePanel from '../components/WritePanel.svelte'
  import { today } from '../core/dates'
  import { getLesson, lessonSteps, nextLesson, repeatLater, STAGES, type Step } from '../core/lessons'
  import { recordAnswer } from '../core/mastery'
  import { playToday } from '../core/streak'
  import { exampleFor, label, spoken, verbsFor } from '../core/verbs'
  import type { Form } from '../core/types'
  import { feedback, tap } from '../feedback'
  import { t } from '../i18n'
  import { hush, speak, tts } from '../speech/tts.svelte'
  import { currentGuide } from '../guide.svelte'
  import { app, go, persist } from '../state.svelte'

  let { id }: { id: string } = $props()
  const profile = app.progress.profile
  const route = profile.route
  const lesson = untrack(() => getLesson(id))
  let steps = $state.raw<Step[]>(lesson ? lessonSteps(lesson, route, verbsFor(route), Math.random) : [])
  let at = $state(0)
  let phase = $state<'ask' | 'right' | 'wrong'>('ask')
  let picked = $state('')
  let wait: ReturnType<typeof setTimeout>
  const started = performance.now()

  const step = $derived(steps[at] as Step | undefined)
  const q = $derived(step?.kind === 'question' ? step.q : null)
  /** Avance de 0 a 100 dentro de cada paso. */
  const progress = $derived(STAGES.map((s) => {
    const own = steps.filter((x) => x.stage === s).length
    const before = steps.findIndex((x) => x.stage === s)
    return Math.max(0, Math.min(1, (at - before) / own)) * 100
  }))
  const next = $derived(nextLesson(route, profile.level, app.progress.learned))
  if (!lesson) go('aprende')

  function leave() {
    tap(profile.sound, 'close')
    go(route === 'explorer' ? '' : 'aprende')
  }

  function advance() {
    clearTimeout(wait)
    at++
    phase = 'ask'
    picked = ''
    if (at >= steps.length) finish()
  }

  /** Botones de las fichas: además leen el verbo que se presenta. */
  function forward() {
    tap(profile.sound)
    advance()
    const s = steps[at]
    if (profile.sound && s?.kind === 'card') speak(spoken(s.verb, 'base'))
  }

  function answered(ok: boolean, text: string) {
    if (phase !== 'ask' || step?.kind !== 'question') return
    const { q } = step
    picked = text
    if (q.form) {
      const verb = (app.progress.verbs[q.verb.id] ??= {})
      verb[q.form as Form] = recordAnswer(verb[q.form as Form], ok, today())
      persist()
    }
    phase = ok ? 'right' : 'wrong'
    feedback(phase, profile.sound)
    if (!ok) steps = repeatLater(steps, at)
    if (profile.sound) {
      if (q.kind === 'write' || q.kind === 'choice') speak(spoken(q.verb, 'base'))
      else if (ok) speak(q.form === 'past' && q.verb.speakAs?.past || q.answer)
    }
    if (ok && q.kind !== 'write') wait = setTimeout(advance, q.kind === 'cloze' ? 1500 : 1000)
  }
  const pick = (value: string) => {
    if (step?.kind === 'question' && step.q.kind !== 'write') answered(value === step.q.answer, value)
  }

  function finish() {
    const p = app.progress
    const day = today()
    // Los últimos aprendidos quedan al final: Inicio los nombra.
    const ids = lesson!.verbs.map((v) => v.id)
    p.learned = [...p.learned.filter((id) => !ids.includes(id)), ...ids]
    p.guide = 'write'
    p.streak = playToday(p.streak, day)
    const seconds = Math.min(1800, Math.round((performance.now() - started) / 1000))
    p.playtime = p.playtime.date === day ? { ...p.playtime, seconds: p.playtime.seconds + seconds } : { date: day, seconds, notices: 0 }
    persist()
    feedback('end', profile.sound)
  }

  onDestroy(() => { clearTimeout(wait); hush() })
</script>

{#snippet hear(word: string, say: string)}
  {#if tts.status !== 'none'}<button data-quiet class="iconbtn" aria-label={t('verb.listen', { word })} onclick={() => speak(say)}><Icon name="sound" /></button>{/if}
{/snippet}

{#if lesson && at >= steps.length}
  <main class="page end">
    <h1>{t('lesson.finished')}</h1>
    <section>
      <p>{t('lesson.now')}</p>
      {#each lesson.verbs as v}
        <div class="known"><Drawing verb={v} size={52} />
          <p><strong class="big" lang="en">{v.base}</strong><br><span class="muted">{label(v, 'meaning')}</span></p>{@render hear(v.base, spoken(v, 'base'))}</div>
      {/each}
    </section>
    {#if route === 'explorer'}
      <div class="buttons">
        <a class="btn cut" href="#/{currentGuide()!.path}">{t(`guide.now.${currentGuide()!.step}`)}</a>
        <button class="btn soft cut" onclick={leave}>{t('lesson.home')}</button>
      </div>
    {:else}
    <PracticeModes />
    <div class="buttons">
      {#if next}<a class="btn cut" href="#/leccion/{next.id}">{t('lesson.nextLesson')}</a>{/if}
      <button class="btn soft cut" onclick={leave}>{t('lesson.back')}</button>
    </div>
    {/if}
  </main>
{:else if step}
  <main class="lesson">
    <header>
      <button class="iconbtn" aria-label={t('lesson.exit')} onclick={leave}><Icon name="close" /></button>
      <ol>
        {#each STAGES as s, i}
          <li aria-current={step.stage === s ? 'step' : undefined}><span>{i + 1}. {t(`stage.${s}`)}</span>
            <div class="bar"><div style="width: {progress[i]}%"></div></div></li>
        {/each}
      </ol>
    </header>

    {#if step.kind === 'card'}
      <div class="card">
        <div class="hero">
          <h1 lang="en" style="--n: {step.verb.base.length}">{step.verb.base}</h1>
          <Drawing verb={step.verb} size="clamp(84px, 28vw, 150px)" />
        </div>
        <div><p class="tr">{label(step.verb, 'meaning')}</p><p class="ipa">/{step.verb.ipa.base}/</p></div>
        {@render hear(step.verb.base, spoken(step.verb, 'base'))}
        <div class="example"><span class="tag present">{t('lesson.example')}</span>
          <p><span lang="en" class="en">{exampleFor(step.verb, 'third').en}</span><br><span class="muted">{exampleFor(step.verb, 'third').es}</span></p>{@render hear(exampleFor(step.verb, 'third').en, exampleFor(step.verb, 'third').en)}</div>
      </div>
      <button class="btn cut" onclick={forward}>{t(steps[at + 1]?.stage === 'meet' ? 'lesson.next' : 'lesson.toConjugate')}</button>
    {:else if step.kind === 'table'}
      {#key at}<TenseTables verb={step.verb} {route} onready={forward} />{/key}
    {:else if q?.kind === 'conjugate'}
      <ConjugatePanel {q} {route} {picked} {phase} onpick={pick} onnext={advance} />
    {:else if q?.kind === 'cloze'}
      <ClozePanel {q} route="explorer" {picked} {phase} onpick={pick} onnext={advance} />
    {:else if q?.kind === 'write'}
      <WritePanel {q} number={at} route="explorer" {picked} {phase} onanswer={answered} onnext={advance} />
    {:else if q}
      <ChoicePanel {q} {route} {picked} {phase} slots={false} onpick={pick} onnext={advance} />
    {/if}
  </main>
{/if}

<style>
  .lesson { min-height: 100dvh; max-width: 1040px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; padding: calc(16px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)); }
  header { display: flex; gap: 12px; align-items: center; }
  ol { flex: 1; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  li { display: grid; gap: 4px; font-size: var(--t1); color: var(--muted); }
  li[aria-current] { color: var(--ink); font-weight: 600; }
  .bar { height: 8px; background: var(--card); } .bar div { height: 8px; background: var(--ink); }
  .card { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
  .card { align-items: center; text-align: center; }
  .hero { display: flex; justify-content: center; align-items: center; gap: 20px; }
  .card h1 { font-size: min(clamp(80px, 26vw, 150px), 185vw / var(--n, 1)); }
  .tr { font-size: clamp(28px, 8vw, 38px); font-weight: 600; } .ipa { font-family: system-ui, sans-serif; color: var(--muted); }
  .example { background: var(--panel); padding: 14px; width: 100%; display: grid; gap: 10px; justify-items: center; }
  .example .tag { font-size: var(--t3); } .en { font-size: var(--t4); font-weight: 600; }
  .end { max-width: 640px; } .end section { display: grid; gap: 12px; }
  .known { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; background: var(--panel); padding: 12px 14px; }
  .known p { grid-column: 2; } .known .big { font-size: clamp(36px, 10vw, 50px); } .known :global(button) { grid-column: 3; }
  .buttons { display: grid; gap: 10px; }
  @media (max-height: 460px) and (max-width: 699px) { .lesson { gap: 8px; padding-top: calc(8px + env(safe-area-inset-top)); padding-bottom: 8px; } }
</style>
