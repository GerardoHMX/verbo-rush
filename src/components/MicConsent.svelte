<script lang="ts">
  import { app, persist } from '../state.svelte'
  import { t } from '../i18n'
  let { onenable }: { onenable?: () => void } = $props()
  let agreed = $state(false)
  function enable() {
    app.progress.profile.mic = true
    persist()
    onenable?.()
  }
</script>
<div class="consent">
  <p>{t('mic.text')}</p>
  <label><input id="mic-adult" type="checkbox" bind:checked={agreed}> <span>{t('mic.adult')}</span></label>
  <button class="btn cut" disabled={!agreed} onclick={enable}>{t('mic.enable')}</button>
</div>
<style>
  .consent { display: grid; gap: 14px; }
  label { display: flex; gap: 12px; align-items: center; min-height: 48px; font-weight: 600; cursor: pointer; }
  input { width: 26px; height: 26px; accent-color: var(--ink); flex: none; }
</style>
