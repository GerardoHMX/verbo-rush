<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import ChoicePanel from '../components/ChoicePanel.svelte'
  import ClozePanel from '../components/ClozePanel.svelte'
  import ConjugatePanel from '../components/ConjugatePanel.svelte'
  import Icon from '../components/Icon.svelte'
  import PracticeModes from '../components/PracticeModes.svelte'
  import WritePanel from '../components/WritePanel.svelte'
  import { tables } from '../core/conjugation'
  import { today } from '../core/dates'
  import { getLesson, lessonSteps, nextLesson, repeatLater, STAGES, type Step } from '../core/lessons'
  import { recordAnswer } from '../core/mastery'
  import { playToday } from '../core/streak'
  import { exampleFor, label, spoken, verbsFor } from '../core/verbs'
  import type { Form, Verb } from '../core/types'
  import { feedback, tap } from '../feedback'
  import { t } from '../i18n'
  import { hush, speak, tts } from '../speech/tts.svelte'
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
    go('aprende')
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
    p.learned = [...new Set([...p.learned, ...lesson!.verbs.map((v) => v.id)])]
    p.streak = playToday(p.streak, day)
    const seconds = Math.min(1800, Math.round((performance.now() - started) / 1000))
    p.playtime = p.playtime.date === day ? { ...p.playtime, seconds: p.playtime.seconds + seconds } : { date: day, seconds, notices: 0 }
    persist()
    feedback('end', profile.sound)
  }

  const tip = (v: Verb) => v.id === 'be' ? t('lesson.tipBe') : t('lesson.tipThird', { word: v.thirdPerson })
  const pastTip = (v: Verb) => v.id === 'be' ? '' : v.type === 'regular' ? t('lesson.tipRegular') : t('lesson.tipIrregular', { word: v.past[0] })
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
        <div class="known">{#if v.drawing}<img src="emoji/{v.drawing}.svg" alt="" width="52" height="52">{/if}
          <p><strong class="big" lang="en">{v.base}</strong><br><span class="muted">{label(v, 'meaning')}</span></p>{@render hear(v.base, spoken(v, 'base'))}</div>
      {/each}
    </section>
    <PracticeModes />
    <div class="buttons">
      {#if next}<a class="btn cut" href="#/leccion/{next.id}">{t('lesson.nextLesson')}</a>{/if}
      <button class="btn soft cut" onclick={leave}>{t('lesson.back')}</button>
    </div>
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
          <div><h1 lang="en" style="--n: {step.verb.base.length}">{step.verb.base}</h1><p class="tr">{label(step.verb, 'meaning')}</p><p class="ipa">/{step.verb.ipa.base}/</p></div>
          {#if step.verb.drawing}<img src="emoji/{step.verb.drawing}.svg" alt="" width="120" height="120">{/if}
        </div>
        {@render hear(step.verb.base, spoken(step.verb, 'base'))}
        <div class="example"><span class="tag present">{t('lesson.example')}</span>
          <p><span lang="en" class="en">{exampleFor(step.verb, 'third').en}</span><br><span class="muted">{exampleFor(step.verb, 'third').es}</span></p>{@render hear(exampleFor(step.verb, 'third').en, exampleFor(step.verb, 'third').en)}</div>
      </div>
      <button class="btn cut" onclick={forward}>{t(steps[at + 1]?.stage === 'meet' ? 'lesson.next' : 'lesson.toConjugate')}</button>
    {:else if step.kind === 'table'}
      <div class="table">
        <h1 class="small">{t('lesson.table')} <span lang="en">{step.verb.base}</span></h1>
        {#each tables(step.verb, route) as tb}
          <section class={tb.family}>
            <h2><Icon name={tb.family} size={18} />{t(`tense.${tb.key}`)}</h2>
            <dl lang="en">{#each tb.persons as p}<div><dt>{p.who.join(', ')}</dt><dd>{p.text}</dd></div>{/each}</dl>
          </section>
        {/each}
        <p class="tips">{tip(step.verb)} {pastTip(step.verb)}</p>
      </div>
      <button class="btn cut" onclick={forward}>{t('lesson.ready')}</button>
    {:else if q?.kind === 'conjugate'}
      <ConjugatePanel {q} {picked} {phase} onpick={pick} onnext={advance} />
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
  li { display: grid; gap: 4px; font-size: 14px; color: var(--muted); }
  li[aria-current] { color: var(--ink); font-weight: 600; }
  .bar { height: 8px; background: var(--card); } .bar div { height: 8px; background: var(--ink); }
  .card, .table { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
  .hero { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .hero img { width: clamp(84px, 28vw, 150px); height: auto; }
  .card h1 { font-size: min(clamp(80px, 26vw, 150px), 185vw / var(--n, 1)); }
  .tr { font-size: 26px; font-weight: 600; } .ipa { font-family: system-ui, sans-serif; color: var(--muted); }
  .example { background: var(--panel); padding: 14px; display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; }
  .example .tag { grid-column: 1 / -1; font-size: 15px; } .en { font-size: 20px; font-weight: 600; }
  .small { font-size: 32px; } .table { gap: 10px; }
  .table section { background: var(--panel); }
  .table h2 { background: var(--c); color: var(--night); font: 600 15px/1.3 'Saira', sans-serif; padding: 5px 12px; display: flex; align-items: center; gap: 6px; }
  dl { margin: 0; padding: 4px 12px 6px; }
  dl div { display: grid; grid-template-columns: 5fr 6fr; gap: 10px; align-items: baseline; padding: 3px 0; }
  dt { color: var(--muted); font-size: 15px; } dd { margin: 0; font-weight: 600; font-size: 18px; }
  .tips { font-weight: 600; }
  .end { max-width: 640px; } .end section { display: grid; gap: 12px; }
  .known { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; background: var(--panel); padding: 12px 14px; }
  .known p { grid-column: 2; } .known .big { font-size: 34px; } .known :global(button) { grid-column: 3; }
  .buttons { display: grid; gap: 10px; }
  @media (max-height: 460px) and (max-width: 699px) { .lesson { gap: 8px; padding-top: calc(8px + env(safe-area-inset-top)); padding-bottom: 8px; } }
  @media (min-width: 700px) { .table { display: grid; grid-template-columns: 1fr 1fr; align-content: center; align-items: start; } .small, .tips { grid-column: 1 / -1; } }
</style>
