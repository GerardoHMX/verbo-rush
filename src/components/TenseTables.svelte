<script lang="ts">
  import { onMount } from 'svelte'
  import { readingMs, tables } from '../core/conjugation'
  import type { Route, Verb } from '../core/types'
  import { chime } from '../feedback'
  import { t } from '../i18n'
  import { spoken } from '../core/verbs'
  import { speakAndWait } from '../speech/tts.svelte'
  import { app } from '../state.svelte'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'
  let { verb, route, onready }: { verb: Verb; route: Route; onready: () => void } = $props()
  const TICK = 100
  const list = $derived(tables(verb, route))
  const ends = $derived(list.map((_, i) => list.slice(0, i + 1).reduce((sum, x) => sum + readingMs(x), 0)))
  const total = $derived(ends[ends.length - 1])
  let read = $state(0)
  /** Primero se presenta y se lee el verbo; después empieza la cuenta. */
  let started = $state(false)
  onMount(() => {
    const intro = setTimeout(async () => {
      if (app.progress.profile.sound) await speakAndWait(spoken(verb, 'base'))
      started = true
    }, 400)
    return () => clearTimeout(intro)
  })
  /** Tiempo verbal que toca leer; al acabar vale `list.length`. */
  const now = $derived(ends.filter((end) => end <= read).length)
  const ready = $derived(read >= total)
  $effect(() => {
    if (!started) return
    const timer = setInterval(() => {
      // Con la pantalla en segundo plano nadie está leyendo.
      if (document.hidden) return
      read += TICK
      // El primer tiempo no suena: acaba de oírse el verbo.
      const section = ends.indexOf(read) + 1
      if (section) chime(app.progress.profile.sound, section, section === list.length)
      if (read >= total) clearInterval(timer)
    }, TICK)
    return () => clearInterval(timer)
  })
  const sections: HTMLElement[] = $state([])
  let button: HTMLButtonElement
  $effect(() => {
    if (!started) return
    const target = now < list.length ? sections[now] : button
    target?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  })
  const tip = (v: Verb) => v.id === 'be' ? t('lesson.tipBe') : t('lesson.tipThird', { word: v.thirdPerson })
  const pastTip = (v: Verb) => v.id === 'be' ? '' : v.type === 'regular' ? t('lesson.tipRegular') : t('lesson.tipIrregular', { word: v.past[0] })
</script>

<div class="table">
  <div class="head"><h1>{t('lesson.table')} <strong class={{ reading: !started }} lang="en">{verb.base}</strong></h1>{#if route === 'explorer'}<Drawing {verb} size="clamp(48px, 15vw, 76px)" />{/if}</div>
  {#each list as tb, i}
    <section class={[tb.family, { now: started && !ready && i === now, later: !started || (!ready && i > now) }]} bind:this={sections[i]}>
      <h2><Icon name={tb.family} size={18} />{t(`tense.${tb.key}`)}</h2>
      <dl lang="en">{#each tb.persons as p}<div><dt>{p.who.join(', ')}</dt><dd>{p.text}</dd></div>{/each}</dl>
    </section>
  {/each}
  <p class="tips">{tip(verb)} {pastTip(verb)}</p>
</div>
<button class="btn cut" disabled={!ready} style="--read: {Math.min(100, (read / total) * 100)}%" bind:this={button} onclick={onready}>{t('lesson.ready')}</button>

<style>
  .table { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
  .head { display: flex; align-items: center; justify-content: center; gap: 12px; }
  h1 { font-size: clamp(27px, 7.8vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 12px; }
  h1 strong { background: var(--lime); color: var(--night); font-size: clamp(44px, 13.5vw, 72px); line-height: 1; padding: .02em .2em .1em; }
  .reading { animation: grow .55s ease-in-out infinite alternate; }
  @keyframes grow { to { transform: scale(1.06); } }
  section { background: var(--panel); transition: opacity .3s; }
  /* Lo que aún no toca leer queda atenuado; el tiempo que se lee late con su color. */
  .later { opacity: .35; }
  .now { outline: 3px solid var(--c); animation: pulse 1.1s ease-in-out infinite alternate; }
  @keyframes pulse { from { outline-offset: 0; } to { outline-offset: 5px; } }
  h2 { background: var(--c); color: var(--night); font: 600 var(--t3)/1.3 'Saira', sans-serif; padding: 5px 12px; display: flex; align-items: center; gap: 6px; }
  dl { margin: 0; padding: 4px 12px 6px; }
  dl div { display: grid; grid-template-columns: 5fr 6fr; gap: 10px; align-items: baseline; padding: 3px 0; }
  dt { color: var(--muted); font-size: var(--t1); } dd { margin: 0; font-weight: 600; font-size: var(--t3); }
  .tips { font-weight: 600; text-align: center; }
  section { scroll-margin: 16px; }
  /* Mientras se lee, la barra inferior del botón muestra cuánto falta. */
  .btn:disabled { opacity: 1; color: var(--muted); background: linear-gradient(var(--lime), var(--lime)) left bottom / var(--read) 8px no-repeat var(--card); }
  @media (min-width: 700px) { .table { display: grid; grid-template-columns: 1fr 1fr; align-content: center; align-items: start; } .head, .tips { grid-column: 1 / -1; } }
</style>
