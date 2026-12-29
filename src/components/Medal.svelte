<script lang="ts">
  import type { Medal } from '../core/types'
  import { t } from '../i18n'
  import Icon from './Icon.svelte'
  let { medal }: { medal: Medal } = $props()
</script>
<span class="medal {medal}">{#if medal !== 'new'}<Icon name="medal" size={18} />{/if}{t(`medal.${medal}`)}</span>
<style>
  .medal { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; font-size: var(--t1); font-weight: 600; color: var(--night); white-space: nowrap; }
  .new { color: var(--muted); padding-inline: 0; }
  .bronze { background: var(--bronze); } .silver { background: var(--silver); } .gold { background: var(--gold); }
</style>
