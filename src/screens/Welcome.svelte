<script lang="ts">
  import { app, go, persist } from '../state.svelte'
  import RoutePicker from '../components/RoutePicker.svelte'
  import type { Route } from '../core/types'
  import { t } from '../i18n'
  function pick(route: Route) {
    app.progress.profile.route = route
    app.progress.profile.onboarded = true
    persist()
    go('')
  }
</script>
<main>
  <p class="big name">{t('app.name')}</p>
  <div class="body">
    <h1>{t('welcome.title')}</h1>
    <p class="muted">{t('welcome.text')}</p>
    <RoutePicker value={null} onpick={pick} />
  </div>
</main>
<style>
  main { min-height: 100dvh; display: flex; flex-direction: column; }
  .name { background: var(--night); color: var(--lime); font-size: clamp(76px, 25vw, 170px); line-height: .84; padding: calc(40px + env(safe-area-inset-top)) max(24px, calc(50vw - 420px)) 36px; max-width: 100%; }
  .body { width: 100%; max-width: 888px; margin: 0 auto; padding: 32px 24px; display: grid; gap: 16px; }
  h1 { font-size: 40px; }
</style>
