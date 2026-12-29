<script lang="ts">
  import type { Route } from '../core/types'
  import { verbsFor } from '../core/verbs'
  import { t } from '../i18n'
  let { value, onpick }: { value: Route | null; onpick: (r: Route) => void } = $props()
</script>
<div class="routes">
  {#each ['explorer', 'pro'] as const as r}
    <button class={['cut', { on: value === r }]} aria-pressed={value === r} onclick={() => onpick(r)}>
      <span class="big">{t(`route.${r}`)}</span>
      <span>{t(`route.${r}.text`, { n: verbsFor(r).length })}</span>
    </button>
  {/each}
</div>
<style>
  .routes { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
  button { background: var(--card); padding: 20px 24px; text-align: left; display: grid; gap: 8px; align-content: start; }
  .on { background: var(--lime); color: var(--night); }
  .big { font-size: clamp(42px, 11.5vw, 60px); }
</style>
