<script lang="ts">
  import { app, go, persist } from '../state.svelte'
  import Icon from '../components/Icon.svelte'
  import { verbMedal } from '../core/mastery'
  import { currentStreak } from '../core/streak'
  import { verbsFor } from '../core/verbs'
  import { t } from '../i18n'

  const profile = $derived(app.progress.profile)
  const streak = $derived(currentStreak(app.progress.streak, app.day))
  const record = $derived(app.progress.records[`timed:${profile.route}`])
  const medals = $derived(verbsFor(profile.route).filter((v) => verbMedal(app.progress.verbs[v.id], profile.route) !== 'new').length)
  const daily = $derived(app.progress.daily.find((d) => d.date === app.day && d.route === profile.route))
  const modes = ['trio', 'timed', 'voice'] as const
  const hint = $derived(profile.mode === 'timed' && profile.route === 'explorer' && !profile.clock ? 'mode.timed.free' as const : `mode.${profile.mode}.text` as const)
  function pick(m: (typeof modes)[number]) {
    app.progress.profile.mode = m
    persist()
  }
</script>

<div class="home">
  <header>
    <div class="top">
      <h1>{t('app.name')}</h1>
      <a href="#/perfil"><span>{profile.nickname ? t('home.hello', { name: profile.nickname }) : t('route.current', { route: t(`route.${profile.route}`) })}</span>
        <img src="emoji/{profile.avatar}.svg" alt="" width="36" height="36"></a>
    </div>
    <div class="stats">
      <div><span class="big lime">{streak.days}</span><span>{t(streak.days === 1 ? 'home.streak.one' : 'home.streak')}</span></div>
      {#if record}<div><span class="big">{record}</span><span>{t('home.record')}</span></div>
      {:else}<div><span class="big">{medals}</span><span>{t('home.mastered')}</span></div>{/if}
    </div>
  </header>
  <div class="actions">
    <button class="play cut" onclick={() => go(`jugar/${profile.mode}`)}>
      <Icon name="play" size={56} />
      <span><span class="big">{t('home.play')}</span><span class="hint">{t(`mode.${profile.mode}`)}. {t(hint)}</span></span>
    </button>
    <div class="modes" role="group" aria-label={t('home.mode')}>
      {#each modes as m}<button aria-pressed={profile.mode === m} onclick={() => pick(m)}>{t(`mode.${m}`)}</button>{/each}
    </div>
    <button class="daily cut" disabled={!!daily} onclick={() => go('jugar/daily')}>
      <span class="big">{t('home.daily')}</span>
      <span>{daily ? t('home.daily.done', { correct: daily.correct, total: daily.total }) : t('home.daily.todo')}</span>
    </button>
  </div>
</div>

<style>
  .home { flex: 1; display: flex; flex-direction: column; }
  header { background: var(--night); color: #fff; padding: calc(12px + env(safe-area-inset-top)) 20px 16px; display: grid; gap: 12px; align-content: space-between; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  h1 { font-size: clamp(26px, 8vw, 32px); white-space: nowrap; flex: none; }
  .top a { display: flex; align-items: center; gap: 10px; min-height: 48px; font-weight: 600; text-decoration: none; }
  .top a span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .stats div { display: grid; gap: 4px; align-content: start; }
  .stats .big { font-size: clamp(64px, 13dvh, 110px); line-height: .85; }
  .lime { color: var(--lime); }
  .actions { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 14px 20px; }
  .play { --cut: 36px; flex: 1; min-height: 168px; background: var(--lime); color: var(--night); padding: 16px 24px; display: flex; flex-direction: column; justify-content: space-between; text-align: left; }
  .play > span { display: grid; gap: 2px; }
  .play .big { font-size: clamp(60px, 12dvh, 100px); line-height: 1.08; }
  .hint { font-weight: 600; padding-right: 36px; }
  .modes { display: grid; grid-template-columns: repeat(3, auto); gap: 8px; }
  .modes button { min-height: 48px; background: var(--card); font-weight: 600; padding: 0 6px; }
  .modes [aria-pressed='true'] { background: var(--ink); color: var(--bg); }
  .daily { background: var(--card); min-height: 72px; padding: 12px 32px 12px 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: left; }
  .daily .big { font-size: 28px; }
  .daily:disabled { cursor: default; color: var(--muted); }
  @media (min-width: 900px), (min-width: 700px) and (orientation: landscape) {
    .home { display: grid; grid-template-columns: 2fr 3fr; }
    .actions { padding: 32px; gap: 16px; }
    header { padding: 32px; }
    .stats { grid-template-columns: 1fr; gap: 32px; }
    .stats .big { font-size: clamp(90px, 20dvh, 180px); }
    .play .big { font-size: clamp(90px, 20dvh, 170px); }
  }
</style>
