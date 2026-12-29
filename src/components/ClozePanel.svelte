<script lang="ts">
  import type { ClozeQuestion } from '../core/questions'
  import type { Route } from '../core/types'
  import { familyOf } from '../core/verbs'
  import { t } from '../i18n'
  import Drawing from './Drawing.svelte'
  import Icon from './Icon.svelte'

  let { q, route, picked, phase, onpick, onnext }: {
    q: ClozeQuestion; route: Route; picked: string; phase: 'ask' | 'right' | 'wrong'
    onpick: (v: string) => void; onnext: () => void
  } = $props()
  const family = $derived(familyOf(q.form))
  // En Pro, la traducción y el tiempo darían la respuesta: se ven después.
  const help = $derived(route === 'explorer' || phase !== 'ask')
  const focus = (el: HTMLElement) => el.focus()
</script>

<div class="panel">
  <div class="ask">
    <h1>{t('quiz.title')}</h1>
    <p class="sentence" lang="en">{q.before}{#if phase === 'ask'}<span class="blank"><span class="sr">{t('play.missing')}</span></span>{:else}<strong class={family}>{q.answer}</strong>{/if}{q.after}</p>
    <div class="help">{#if help}<div><span class="tag {family}"><Icon name={family} size={20} />{t(`family.${family}`)}</span><p class="muted">{q.es}</p></div>{/if}{#if route === 'explorer'}<Drawing verb={q.verb} size="clamp(64px, 11dvh, 120px)" />{/if}</div>
  </div>
  <div class="answers">
    {#each q.options as o (o)}
      <button class={['cut opt', { good: phase !== 'ask' && o === q.answer, bad: phase === 'wrong' && o === picked }]} lang="en" aria-disabled={phase !== 'ask'} onclick={() => onpick(o)}>
        {#if phase !== 'ask' && o === q.answer}<Icon name="check" />{:else if phase === 'wrong' && o === picked}<Icon name="close" />{/if}{o}
      </button>
    {/each}
    <div class="feedback" aria-live="polite">
      {#if phase === 'right'}<p class="big">{t('play.right')}</p>
      {:else if phase === 'wrong'}
        <p>{t('quiz.wrong')} <strong lang="en">{q.answer}</strong></p>
        <button class="btn cut" {@attach focus} onclick={onnext}>{t('play.next')}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .panel { flex: 1; display: flex; flex-direction: column; gap: 12px; text-align: center; }
  .ask { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
  h1 { font: 600 var(--t2)/1.25 'Saira', system-ui, sans-serif; color: var(--muted); }
  .sentence { font: 800 clamp(34px, min(11vw, 6.6dvh), 68px)/1.12 'Saira Condensed', 'Arial Narrow', sans-serif; text-wrap: balance; }
  .sentence strong { background: var(--c); color: var(--night); padding: 0 .2em .06em; display: inline-block; line-height: 1.02; }
  .blank { display: inline-block; width: 2.6em; height: .8em; border-bottom: 5px solid currentColor; }
  .help { min-height: 64px; display: flex; align-items: center; justify-content: center; gap: 16px; } .help p { margin-top: 8px; }
  .answers { display: grid; gap: 8px; }
  .opt { background: var(--card); min-height: clamp(52px, 8.5dvh, 84px); padding: 8px 20px; display: flex; align-items: center; justify-content: center; gap: 8px; font: 800 clamp(34px, 9.6vw, 46px)/1.05 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .good { background: var(--perfect); color: var(--night); }
  .bad { background: var(--ink); color: var(--bg); text-decoration: line-through; }
  .feedback { min-height: 100px; padding-top: clamp(6px, 2dvh, 20px); display: grid; gap: clamp(16px, 3.4dvh, 32px); align-content: start; font-size: var(--t3); }
  .feedback .big { font-size: clamp(36px, 10vw, 50px); text-align: center; }
  @media (min-width: 700px) { .sentence { font-size: 68px; } .opt { font-size: 50px; min-height: 100px; } }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) {
    .panel { display: grid; grid-template-columns: 3fr 2fr; gap: 40px; align-items: center; }
    .sentence { font-size: clamp(36px, 5.4vw, 68px); } .opt { min-height: clamp(56px, 12dvh, 100px); }
  }
</style>
