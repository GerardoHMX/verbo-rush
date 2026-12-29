<script lang="ts">
  import levels from '../../content/levels.json'
  import type { Level } from '../core/types'
  import { VERBS } from '../core/verbs'
  import { t } from '../i18n'
  let { value, onpick }: { value: Level | null; onpick: (l: Level) => void } = $props()
</script>
<div class="levels">
  {#each levels.levels as l}
    <button aria-pressed={value === l.id} onclick={() => onpick(l.id as Level)}>
      <span class="big">{l.id}</span><span>{l.name}</span><span class="n">{t('level.count', { n: VERBS.filter((v) => v.level === l.id).length })}</span>
    </button>
  {/each}
</div>
<style>
  .levels { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); }
  button { background: var(--card); padding: 14px 16px; text-align: left; display: grid; gap: 2px; align-content: start; }
  @media (max-width: 460px) { button:last-child:nth-child(odd) { grid-column: 1 / -1; } }
  [aria-pressed='true'] { background: var(--lime); color: var(--night); }
  .big { font-size: clamp(42px, 11.5vw, 60px); }
  .n { font-size: var(--t1); }
</style>
