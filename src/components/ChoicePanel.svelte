<script lang="ts">
  import type { ChoiceQuestion, ListenQuestion } from '../core/questions'
  import type { Form, Route } from '../core/types'
  import { exampleFor, familyOf, label, spoken } from '../core/verbs'
  import { t } from '../i18n'
  import { speak } from '../speech/tts.svelte'
  import Icon from './Icon.svelte'

  let { q, route, picked, phase, slots, onpick, onnext }: {
    q: ChoiceQuestion | ListenQuestion; route: Route; picked: string; phase: 'ask' | 'right' | 'wrong'
    slots: boolean; onpick: (v: string) => void; onnext: () => void
  } = $props()

  const family = $derived(familyOf(q.form))
  const trio = $derived<(Form | 'base')[]>(route === 'explorer' ? ['base', 'past', 'meaning'] : ['base', 'past', 'participle'])
  const showSlots = $derived(slots && q.kind === 'choice' && trio.includes(q.form as Form))
  const example = $derived(q.form === 'base' ? null : exampleFor(q.verb, q.form as Form))
  const focus = (el: HTMLElement) => el.focus()
</script>

<div class="panel">
  <div class="ask">
    {#if q.kind === 'listen'}
      <h1 class="title">{t('listen.title')}</h1>
      <button data-quiet class="hear cut" aria-label={t('listen.again')} onclick={() => speak(spoken(q.verb, q.form))}><Icon name="sound" size={72} /></button>
    {:else}
      <div class="row">
        <div>
          {#if q.form === 'meaning'}<span class="tag"><Icon name="meaning" size={22} />{t('form.meaning')}</span>
          {:else}<span class="tag {family}"><Icon name={family} size={22} />{t(`form.${q.form}`)}</span>{/if}
          <h1 lang="en" style="--n: {q.verb.base.length}">{q.verb.base}</h1>
          {#if q.form !== 'meaning' && !(showSlots && route === 'explorer')}<p class="muted">{label(q.verb, 'meaning')}</p>{/if}
        </div>
        {#if route === 'explorer' && q.verb.drawing && q.form !== 'meaning'}<img src="emoji/{q.verb.drawing}.svg" alt="">{/if}
      </div>
      {#if showSlots}
        <div class="slots">
          {#each trio as f}
                        <div class={[f !== 'meaning' && familyOf(f), { target: f === q.form }]}>
              <span>{t(`form.${f}`)}</span>
              <strong class={{ tight: label(q.verb, f).length > 8 && f !== 'meaning' }} lang={f === 'meaning' ? 'es' : 'en'}>{#if f === q.form && phase === 'ask'}<span aria-hidden="true">?</span><span class="sr">{t('play.missing')}</span>{:else}{label(q.verb, f)}{/if}</strong>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>

  <div class="answers">
    <div class="grid">
      {#each q.options as o (o)}
        <button class={['cut opt', { long: o.length > 8, good: phase !== 'ask' && o === q.answer, bad: phase === 'wrong' && o === picked }]}
          lang={q.form === 'meaning' ? 'es' : 'en'} aria-disabled={phase !== 'ask'} onclick={() => onpick(o)}>
          {#if phase !== 'ask' && o === q.answer}<Icon name="check" />{:else if phase === 'wrong' && o === picked}<Icon name="close" />{/if}{o}
        </button>
      {/each}
    </div>
    <div class="feedback" aria-live="polite">
      {#if phase === 'right'}<p class="big">{t('play.right')}</p>
      {:else if phase === 'wrong'}
        <div class="fix">
          <p>{t(q.form === 'meaning' ? 'play.meaningWrong' : 'play.wrong')} <strong lang={q.form === 'meaning' ? 'es' : 'en'}>{q.answer}</strong></p>
          {#if example}<p><span lang="en">{example.en}</span><br><span class="muted">{example.es}</span></p>{/if}
        </div>
        <button class="btn cut" {@attach focus} onclick={onnext}>{t('play.next')}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .panel { flex: 1; display: flex; flex-direction: column; gap: 16px; }
  .ask { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .row img { width: clamp(84px, 26vw, 150px); }
  h1 { font-size: min(clamp(72px, min(34vw, 17dvh), 136px), 185vw / var(--n, 1)); line-height: .98; margin: 6px 0 2px; padding-bottom: .1em; }
  h1.title { font-size: 40px; text-align: center; }
  .hear { --cut: 28px; background: var(--lime); color: var(--night); width: min(200px, 60vw); height: clamp(110px, 22dvh, 180px); margin: 0 auto; display: grid; place-items: center; }
  p { font-size: 18px; }
  .slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .slots div { background: var(--panel); padding: 8px 10px; display: grid; gap: 2px; font-size: 14px; align-content: start; border-top: 4px solid var(--line); }
  .slots strong { font-size: 19px; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
  .slots .tight { font: 800 clamp(13px, 4.2vw, 24px)/1.3 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .slots .target { background: var(--c, var(--lime)); border-color: var(--c, var(--lime)); color: var(--night); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .opt { background: var(--card); min-height: clamp(64px, 11.5dvh, 108px); padding: 8px 14px; display: flex; align-items: center; justify-content: center; gap: 8px; font: 800 clamp(26px, 8.9vw, 34px)/1.05 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .long { font-size: clamp(20px, 6.8vw, 26px); }
  .good { background: var(--perfect); color: var(--night); }
  .bad { background: var(--ink); color: var(--bg); text-decoration: line-through; }
  .feedback { min-height: 40px; margin-top: 12px; display: grid; gap: 12px; }
  .feedback .big { font-size: 34px; text-align: center; }
  .fix { display: grid; gap: 4px; }
  .fix p { font-size: 17px; }
  .fix strong { font-size: 22px; }
  @media (min-width: 700px) {
    h1 { font-size: min(clamp(110px, 17vw, 210px), 185vw / var(--n, 1)); }
    .opt { font-size: 46px; min-height: 130px; } .long { font-size: 36px; }
    .row img { width: 160px; }
    .slots strong { font-size: 26px; } .slots .tight { font-size: 24px; }
  }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) {
    .panel { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; }
    h1 { font-size: min(clamp(110px, 13vw, 180px), 95vw / var(--n, 1)); }
  }
</style>
