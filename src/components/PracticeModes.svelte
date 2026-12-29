<script lang="ts">
  import { tap } from '../feedback'
  import { t } from '../i18n'
  import { app, go } from '../state.svelte'
  import { verbsFor } from '../core/verbs'
  const modes = ['trio', 'quiz', 'write', 'timed', 'voice'] as const
  const count = $derived(verbsFor(app.progress.profile.route).filter((v) => app.progress.learned.includes(v.id)).length)
  function play(m: string) {
    tap(app.progress.profile.sound)
    go(`jugar/${m}/aprendidos`)
  }
</script>
<section>
  <h2>{t('learn.play')}</h2>
  {#if !count}<p class="muted">{t('learn.playLocked')}</p>
  {:else}
    <p class="muted">{t('learn.playText', { n: count })} {#if count < 4}{t('learn.writeLocked')}{/if}</p>
    <div>{#each modes as m}<button disabled={m === 'write' && count < 4} onclick={() => play(m)}>{t(`mode.${m}`)}</button>{/each}</div>
  {/if}
</section>
<style>
  section { display: grid; gap: 10px; }
  div { display: flex; flex-wrap: wrap; gap: 8px; }
  button { flex: 1 1 28%; min-height: 52px; padding: 0 8px; background: var(--card); font-weight: 600; }
  button:disabled { opacity: .45; cursor: default; }
</style>
