<script lang="ts">
  import { app, go, persist } from '../state.svelte'
  import LevelPicker from '../components/LevelPicker.svelte'
  import RoutePicker from '../components/RoutePicker.svelte'
  import type { Level, Route } from '../core/types'
  import { t } from '../i18n'
  let pro = $state(false)
  function pick(route: Route, level?: Level) {
    if (route === 'pro' && !level) { pro = true; return }
    app.progress.profile.route = route
    if (level) app.progress.profile.level = level
    app.progress.profile.onboarded = true
    persist()
    // Quien empieza en Pro va a las lecciones; en Explorador, Inicio ya empieza por aprender.
    go(level === 'A1' ? 'aprende' : '')
  }
</script>
<main>
  <p class="big name">{t('app.name')}</p>
  <div class="body">
    {#if pro}
      <h1>{t('level.title')}</h1>
      <p class="muted">{t('level.text')}</p>
      <LevelPicker value={null} onpick={(l) => pick('pro', l)} />
      <button class="btn soft cut" onclick={() => { pro = false }}>{t('nav.back')}</button>
    {:else}
      <h1>{t('welcome.title')}</h1>
      <p class="muted">{t('welcome.text')}</p>
      <RoutePicker value={null} onpick={(r) => pick(r)} />
      <button class="btn soft cut code" onclick={() => go('duelo')}>{t('welcome.code')}</button>
    {/if}
  </div>
</main>
<style>
  main { min-height: 100dvh; display: flex; flex-direction: column; }
  .name { background: var(--night); color: var(--lime); font-size: clamp(76px, 25vw, 170px); line-height: .84; padding: calc(40px + env(safe-area-inset-top)) max(24px, calc(50vw - 420px)) 36px; max-width: 100%; }
  .body { width: 100%; max-width: 888px; margin: 0 auto; padding: 32px 24px; display: grid; gap: 16px; }
  h1 { font-size: clamp(42px, 11.5vw, 60px); }
  .code { font-size: clamp(24px, 6.8vw, 32px); }
</style>
