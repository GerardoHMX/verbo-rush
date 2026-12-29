<script module lang="ts">
  import type { GuideStep, Medal as MedalName, Verb } from '../core/types'
  export interface Summary {
    points: number; correct: number; answered: number; bestCombo: number; record: boolean; restMinutes: number
    /** Quiz enseña el puntaje como aciertos sobre el total. */
    quiz: boolean
    up: { verb: Verb; medal: MedalName }[]
    review: Verb[]
    /** Palabras escritas, para escucharlas al terminar. */
    words: Verb[]
    /** Lo que toca después en el camino de Explorador. */
    next?: { step: GuideStep; path: string }
  }
</script>
<script lang="ts">
  import Drawing from '../components/Drawing.svelte'
  import Icon from '../components/Icon.svelte'
  import Medal from '../components/Medal.svelte'
  import { app } from '../state.svelte'
  import { label, spoken } from '../core/verbs'
  import { t } from '../i18n'
  import { speak, tts } from '../speech/tts.svelte'
  let { summary: s, again, onend }: { summary: Summary; again?: () => void; onend: () => void } = $props()
  const drawn = app.progress.profile.route === 'explorer'
  const focus = (el: HTMLElement) => el.focus()
</script>

<main>
  <header>
    <h1 tabindex="-1" {@attach focus}>{t(s.record ? 'result.record' : 'result.title')}</h1>
    {#if s.quiz}
      <p class="score"><span class="big">{s.correct}/{s.answered}</span> {t('result.hits')}</p>
      <p>{s.points} {t('result.points')}. {t('result.combo', { n: s.bestCombo })}.</p>
    {:else}
      <p class="score"><span class="big">{s.points}</span> {t('result.points')}</p>
      <p>{t('result.score', { correct: s.correct, total: s.answered })}. {t('result.combo', { n: s.bestCombo })}.</p>
    {/if}
  </header>
  <div class="body">
    {#if s.restMinutes}<p class="rest">{t('result.rest', { n: s.restMinutes })}</p>{/if}
    <div class="lists">
      {#if s.words.length}<section><h2>{t('result.words')}</h2>
        <ul>{#each s.words as verb}<li>
          {#if drawn}<Drawing {verb} />{/if}<span class="main"><strong lang="en">{verb.base}</strong> <span class="ipa">/{verb.ipa.base}/</span><br><span class="muted">{label(verb, 'meaning')}</span></span>
          {#if tts.status !== 'none'}<button data-quiet class="iconbtn" aria-label={t('verb.listen', { word: verb.base })} onclick={() => speak(spoken(verb, 'base'))}><Icon name="sound" /></button>{/if}
        </li>{/each}</ul></section>{/if}
      {#if s.up.length}<section><h2>{t('result.up')}</h2>
        <ul>{#each s.up as { verb, medal }}<li>{#if drawn}<Drawing {verb} />{/if}<strong class="main" lang="en">{verb.base}</strong><Medal {medal} /></li>{/each}</ul></section>{/if}
      {#if s.review.length}<section><h2>{t('result.review')}</h2>
        <ul>{#each s.review as verb}<li>{#if drawn}<Drawing {verb} />{/if}<strong class="main" lang="en">{verb.base}</strong><span class="muted">{[label(verb, 'past'), label(verb, 'participle')].join(', ')}</span></li>{/each}</ul></section>
      {:else if s.answered}<p>{t('result.clean')}</p>{/if}
    </div>
  </div>
  <footer>
    {#if s.next && !s.restMinutes}<a class="btn cut" href="#/{s.next.path}">{t(`guide.now.${s.next.step}`)}</a>
    {:else if again}<button class={['btn cut', { soft: s.restMinutes > 0 }]} onclick={again}>{t('result.again')}</button>{/if}
    <button class={['btn cut', { soft: (again || s.next) && !s.restMinutes }]} onclick={onend}>{t('result.end')}</button>
  </footer>
</main>

<style>
  main { min-height: 100dvh; display: flex; flex-direction: column; }
  header { background: var(--night); color: #fff; padding: calc(28px + env(safe-area-inset-top)) max(20px, calc(50vw - 440px)) 24px; display: grid; gap: 10px; }
  h1 { font-size: clamp(36px, 10vw, 50px); outline: none; }
  .score .big { font-size: clamp(90px, 18dvh, 170px); line-height: .85; color: var(--lime); }
  .score { font-size: var(--t4); }
  .body, footer { width: 100%; max-width: 920px; margin: 0 auto; padding: 24px 20px; }
  .body { flex: 1; display: grid; gap: 24px; align-content: start; }
  .lists { display: grid; gap: 28px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
  ul { list-style: none; margin: 10px 0 0; padding: 0; }
  li strong { min-width: min-content; overflow-wrap: normal; } li > .muted { text-align: right; }
  li { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 48px; border-bottom: 2px solid var(--line); font-size: var(--t3); }
  .main { flex: 1; }
  .ipa { font-family: system-ui, sans-serif; color: var(--muted); font-size: var(--t2); }
  .rest { background: var(--present); color: var(--night); padding: 16px 20px; font-weight: 600; }
  footer { position: sticky; bottom: 0; background: var(--bg); display: flex; gap: 12px; padding-block: 12px calc(16px + env(safe-area-inset-bottom)); }
  footer .btn { flex: 1; }
</style>
