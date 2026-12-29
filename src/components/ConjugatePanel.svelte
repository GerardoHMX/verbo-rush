<script lang="ts">
  import type { ConjugateQuestion } from '../core/conjugation'
  import type { Route } from '../core/types'
  import { label } from '../core/verbs'
  import { t } from '../i18n'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'
  let { q, route, picked, phase, onpick, onnext }: {
    q: ConjugateQuestion; route: Route; picked: string; phase: 'ask' | 'right' | 'wrong'; onpick: (v: string) => void; onnext: () => void
  } = $props()
  const subject = $derived(q.who === 'I' ? 'I' : q.who[0].toUpperCase() + q.who.slice(1))
  const focus = (el: HTMLElement) => el.focus()
</script>
<div class="panel">
  <div class="ask">
    <span class="tag {q.family}"><Icon name={q.family} size={22} />{t(`tense.${q.tense}`)}</span>
    <h1 lang="en">{subject} {#if phase === 'ask'}<span class="blank"><span class="sr">{t('play.missing')}</span></span>{:else}<strong class={q.family}>{q.answer}</strong>{/if}</h1>
    {#if route === 'explorer'}<Drawing verb={q.verb} size="clamp(72px, 13dvh, 120px)" />{/if}
    <p class="muted"><span lang="en">{q.verb.base}</span>: {label(q.verb, 'meaning')}</p>
  </div>
  <div class="answers">
    <p class="muted">{t('lesson.pick')}</p>
    {#each q.options as o (o)}
      <button class={['cut opt', { good: phase !== 'ask' && o === q.answer, bad: phase === 'wrong' && o === picked }]} lang="en" aria-disabled={phase !== 'ask'} onclick={() => onpick(o)}>
        {#if phase !== 'ask' && o === q.answer}<Icon name="check" />{:else if phase === 'wrong' && o === picked}<Icon name="close" />{/if}{o}
      </button>
    {/each}
    <div class="feedback" aria-live="polite">
      {#if phase === 'right'}<p class="big">{t('play.right')}</p>
      {:else if phase === 'wrong'}<p>{t('play.wrong')} <strong lang="en">{subject} {q.answer}</strong></p><button class="btn cut" {@attach focus} onclick={onnext}>{t('play.next')}</button>{/if}
    </div>
  </div>
</div>
<style>
  .panel { flex: 1; display: flex; flex-direction: column; gap: 16px; }
  .ask { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 12px; }
  h1 { font-size: clamp(42px, 13.5vw, 96px); line-height: 1.15; }
  h1 strong { background: var(--c); color: var(--night); padding: 0 .15em .04em; display: inline-block; line-height: 1.02; }
  .blank { display: inline-block; width: 2.4em; height: .8em; border-bottom: 5px solid currentColor; }
  p { font-size: var(--t3); }
  .answers { display: grid; gap: 10px; text-align: center; }
  .opt { background: var(--card); min-height: clamp(56px, 9.5dvh, 84px); padding: 8px 20px; display: flex; align-items: center; justify-content: center; gap: 8px; font: 800 clamp(27px, 8.8vw, 46px)/1.05 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .good { background: var(--perfect); color: var(--night); }
  .bad { background: var(--ink); color: var(--bg); text-decoration: line-through; }
  .feedback { min-height: 100px; padding-top: clamp(6px, 2dvh, 20px); display: grid; gap: clamp(16px, 3.4dvh, 32px); align-content: start; }
  .feedback .big { font-size: clamp(36px, 10vw, 50px); text-align: center; }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) { .panel { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; } h1 { font-size: clamp(38px, 5.5vw, 72px); } }
</style>
