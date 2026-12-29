<script lang="ts">
  import { app, go, persist } from '../state.svelte'
  import Icon from '../components/Icon.svelte'
  import QuickBar from '../components/QuickBar.svelte'
  import Drawing from '../components/Drawing.svelte'
  import { GUIDE } from '../core/guide'
  import { currentGuide } from '../guide.svelte'
  import { nextLesson } from '../core/lessons'
  import { verbMedal } from '../core/mastery'
  import { currentStreak } from '../core/streak'
  import { verbsFor } from '../core/verbs'
  import { tap } from '../feedback'
  import { t } from '../i18n'

  const profile = $derived(app.progress.profile)
  const streak = $derived(currentStreak(app.progress.streak, app.day))
  const record = $derived(app.progress.records[`timed:${profile.route}`])
  const medals = $derived(verbsFor(profile.route).filter((v) => verbMedal(app.progress.verbs[v.id], profile.route) !== 'new').length)
  const daily = $derived(app.progress.daily.find((d) => d.date === app.day && d.route === profile.route))
  const lesson = $derived(nextLesson(profile.route, profile.level, app.progress.learned))
  // En Explorador el botón grande va cambiando con el camino; en Pro lanza el modo elegido.
  const g = $derived(currentGuide())
  const modes = ['trio', 'timed', 'voice', 'quiz', 'write'] as const
  function open(path: string) {
    tap(profile.sound)
    go(path)
  }
  function pick(m: (typeof modes)[number]) {
    tap(profile.sound)
    app.progress.profile.mode = m
    persist()
  }
</script>

<div class="home">
  <header>
    <div class="top">
      <h1>{t('app.name')}</h1>
      <a href="#/perfil"><span>{profile.nickname ? t('home.hello', { name: profile.nickname }) : profile.route === 'pro' ? t('route.proLevel', { level: profile.level }) : t('route.explorer')}</span>
        <img src="emoji/{profile.avatar}.svg" alt="" width="36" height="36"></a>
    </div>
    <QuickBar />
    <a class="stats" href="#/logros" aria-label={t('home.awards', { days: streak.days, streak: t(streak.days === 1 ? 'home.streak.one' : 'home.streak') })}>
      <div><span class="big lime">{streak.days}</span><span>{t(streak.days === 1 ? 'home.streak.one' : 'home.streak')}</span></div>
      {#if record}<div><span class="big">{record}</span><span>{t('home.record')}</span></div>
      {:else}<div><span class="big">{medals}</span><span>{t('home.mastered')}</span></div>{/if}
      <Icon name="next" size={28} />
    </a>
  </header>
  <div class="actions">
    {#if g}
      <ol class="steps" aria-label={t('home.steps')}>
        {#each GUIDE as s, i}<li class={{ done: i < GUIDE.indexOf(g.step) }} aria-current={g.step === s ? 'step' : undefined}>{t(`guide.${s}`)}</li>{/each}
      </ol>
      <button class="play guided {g.step} cut" onclick={() => open(g.path)}>
        <span class="pics">{#each g.verbs as v}<Drawing verb={v} size="clamp(36px, 6.5dvh, 110px)" />{:else}<Icon name="play" size={42} />{/each}</span>
        <span><span class="big">{t(`guide.${g.step}`)}</span><span class="hint">{#if g.step === 'play'}{t('guide.play.text', { mode: t(`mode.${g.mode as 'trio' | 'quiz'}`), n: g.known.length })}{:else}{t(`guide.${g.step}.text`, { n: g.lesson?.number ?? 0, a: g.verbs[0].base, b: g.verbs[1].base })}{/if}</span></span>
      </button>
      <div class="modes" role="group" aria-label={t('home.any')}>
        <button onclick={() => open('aprende')}>{t('nav.learn')}</button>
        {#each ['write', 'voice', 'trio', 'quiz', 'timed'] as const as m}<button onclick={() => open(g.known.length ? `jugar/${m}/aprendidos` : `jugar/${m}`)}>{t(`mode.${m}`)}</button>{/each}
      </div>
    {:else}
      <button class="play cut" onclick={() => open(`jugar/${profile.mode}`)}>
        <Icon name="play" size={40} />
        <span><span class="big">{t('home.play')}</span><span class="hint">{t(`mode.${profile.mode}`)}. {t(`mode.${profile.mode}.text`)}</span></span>
      </button>
      <div class="modes" role="group" aria-label={t('home.mode')}>
        {#each modes as m}<button aria-pressed={profile.mode === m} onclick={() => pick(m)}>{t(`mode.${m}`)}</button>{/each}
      </div>
    {/if}
    <div class={['pair', { one: g, three: !g }]}>
      {#if !g}
        <button class="lesson cut" onclick={() => open('aprende')}>
          <span class="big">{t('nav.learn')}</span>
          <span>{lesson ? lesson.verbs.map((v) => v.base).join(' + ') : t('learn.done')}</span>
        </button>
        <button class="duel cut" onclick={() => open('duelo')}>
          <span class="big">{t('home.duel')}</span>
          <span>{t('home.duel.text')}</span>
        </button>
      {/if}
      <button class="daily cut" disabled={!!daily} onclick={() => open('jugar/daily')}>
        <span class="big">{t('home.daily')}</span>
        <span>{daily ? t('home.daily.done', { correct: daily.correct, total: daily.total }) : t('home.daily.todo')}</span>
      </button>
    </div>
  </div>
</div>

<style>
  .home { flex: 1; display: flex; flex-direction: column; }
  header { background: var(--night); color: #fff; padding: calc(8px + env(safe-area-inset-top)) 20px 12px; display: grid; gap: 8px; align-content: space-between; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  h1 { font-size: clamp(26px, 8vw, 32px); white-space: nowrap; flex: none; }
  .top a { display: flex; align-items: center; gap: 10px; min-height: 48px; font-weight: 600; text-decoration: none; }
  .top a span { text-align: right; line-height: 1.15; text-wrap: balance; overflow-wrap: anywhere; }
  .stats { display: grid; grid-template-columns: auto 1fr auto; gap: 20px; align-items: center; text-decoration: none; }
  .stats div { display: grid; gap: 4px; align-content: start; font-size: var(--t1); line-height: 1.2; }
  .stats .big { font-size: clamp(44px, 7dvh, 110px); line-height: .85; }
  .lime { color: var(--lime); }
  .actions { flex: 1; display: flex; flex-direction: column; gap: 8px; padding: 10px 20px; }
  .play { --cut: 36px; flex: 1; min-height: 148px; background: var(--lime); color: var(--night); padding: 8px 24px 10px; display: flex; flex-direction: column; justify-content: space-between; text-align: left; }
  .play > span { display: grid; gap: 2px; }
  .play .big { font-size: clamp(60px, 12dvh, 100px); line-height: 1.08; }
  .learn { background: var(--present); } .write { background: var(--conditional); } .voice { background: var(--future); }
  .guided .big { font-size: min(clamp(54px, 10dvh, 100px), 21vw); line-height: 1; }
  .guided .pics { display: flex; gap: 14px; }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; font-weight: 600; font-size: var(--t1); color: var(--muted); }
  .steps li { border-top: 6px solid var(--card); padding-top: 4px; } .steps .done { border-color: var(--perfect); } .steps [aria-current] { border-color: var(--ink); color: var(--ink); }
  .one { grid-template-columns: 1fr !important; } .one button { display: flex; justify-content: space-between; align-items: center; min-height: 52px; padding-right: 32px; }
  .duel { background: var(--conditional); color: var(--night); font-weight: 600; }
  .hint { font-weight: 600; padding-right: 36px; }
  .modes { display: flex; flex-wrap: wrap; gap: 6px; }
  .modes button { flex: 1 1 26%; min-width: max-content; min-height: 44px; background: var(--card); font-weight: 600; padding: 0 6px; }
  .modes [aria-pressed='true'] { background: var(--ink); color: var(--bg); }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .pair button { min-height: 68px; padding: 10px 14px; display: grid; gap: 4px; align-content: center; text-align: left; font-size: var(--t1); overflow-wrap: anywhere; }
  .pair .big { font-size: clamp(28px, 8vw, 38px); }
  .three { grid-template-columns: 1.1fr .9fr 1.1fr; } .three button { padding: 8px 6px 8px 10px; font-size: min(var(--t1), 3.9vw); line-height: 1.2; } .three .big { font-size: clamp(22px, 6.5vw, 38px); }
  .lesson { background: var(--present); color: var(--night); font-weight: 600; }
  .daily { background: var(--card); }
  .daily:disabled { cursor: default; color: var(--muted); }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) {
    .home { display: grid; grid-template-columns: 2fr 3fr; }
    .actions { padding: 32px; gap: 16px; }
    header { padding: 32px; }
    .stats { grid-template-columns: 1fr auto; gap: 32px 16px; } .stats :global(svg) { grid-area: 1 / 2 / 3; }
    .stats .big { font-size: clamp(90px, 20dvh, 180px); }
    .play .big { font-size: clamp(90px, 20dvh, 170px); } .guided .big { font-size: min(20dvh, 13vw); }
  }
</style>
