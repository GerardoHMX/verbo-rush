<script lang="ts">
  import Drawing from '../components/Drawing.svelte'
  import Icon from '../components/Icon.svelte'
  import PracticeModes from '../components/PracticeModes.svelte'
  import { isDone, lessonsFor, nextLesson } from '../core/lessons'
  import { label, LEVELS } from '../core/verbs'
  import { t } from '../i18n'
  import { app } from '../state.svelte'

  const profile = $derived(app.progress.profile)
  const learned = $derived(app.progress.learned)
  const all = $derived(lessonsFor(profile.route))
  const next = $derived(nextLesson(profile.route, profile.level, learned))
  const groups = $derived(LEVELS.map((level) => ({ level, lessons: all.filter((l) => l.level === level) })).filter((g) => g.lessons.length))
</script>

<div class="page">
  <h1>{t('learn.title')}</h1>
  <p class="muted">{t('learn.text')}</p>
  {#if next}
    <a class="next cut" href="#/leccion/{next.id}">
      <span>{t('learn.lesson', { n: next.number })}{profile.route === 'pro' ? `, ${next.level}` : ''}</span>
      <span class="big" lang="en">{next.verbs.map((v) => v.base).join(' + ')}</span>
      <span>{next.verbs.map((v) => label(v, 'meaning')).join(' + ')}</span>
      {#if profile.route === 'explorer'}<span class="pics">{#each next.verbs as v}<Drawing verb={v} size={64} />{/each}</span>{/if}
      <span class="go"><Icon name="play" />{t('learn.start')}</span>
    </a>
  {:else}<p>{t('learn.all')}</p>{/if}
  <PracticeModes />
  {#each groups as g (g.level)}
    <details open={groups.length === 1 || g.level === (next?.level ?? profile.level)}>
      <summary><span class="big">{groups.length === 1 ? t('route.explorer') : g.level}</span><span class="muted">{t('learn.progress', { done: g.lessons.filter((l) => isDone(l, learned)).length, total: g.lessons.length })}</span></summary>
      <ol>
        {#each g.lessons as l (l.id)}
          <li><a href="#/leccion/{l.id}" class={{ done: isDone(l, learned), current: l.id === next?.id }}>
            <span class="n">{#if isDone(l, learned)}<Icon name="check" size={20} />{:else}{l.number}{/if}</span>
            <span class="names"><strong lang="en">{l.verbs.map((v) => v.base).join(' + ')}</strong><span class="muted">{l.verbs.map((v) => label(v, 'meaning')).join(' + ')}</span></span>
            {#if profile.route === 'explorer'}<span class="pics">{#each l.verbs as v}<Drawing verb={v} size={34} />{/each}</span>{/if}
            {#if isDone(l, learned)}<span class="state">{t('learn.done')}</span>{:else if l.id === next?.id}<span class="state">{t('learn.next')}</span>{/if}
          </a></li>
        {/each}
      </ol>
    </details>
  {/each}
</div>

<style>
  .page > h1 { font-size: clamp(42px, 11.5vw, 60px); }
  .next { --cut: 28px; background: var(--present); color: var(--night); padding: 18px 22px; display: grid; gap: 6px; text-decoration: none; font-weight: 600; }
  .next .big { font-size: clamp(38px, 12vw, 64px); overflow-wrap: anywhere; }
  .pics { display: flex; gap: 8px; }
  .go { display: flex; align-items: center; gap: 8px; margin-top: 10px; font: 800 clamp(30px, 8.6vw, 40px)/1 'Saira Condensed', sans-serif; }
  summary { display: flex; justify-content: space-between; align-items: center; min-height: 52px; cursor: pointer; border-bottom: 3px solid var(--ink); }
  summary::-webkit-details-marker { display: none; }
  summary .big { font-size: clamp(34px, 9.6vw, 46px); }
  ol { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); }
  li a { background: var(--panel); min-height: 68px; height: 100%; padding: 8px 10px 8px 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; text-decoration: none; }
  .n { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: var(--card); font-weight: 600; }
  .names { flex: 1 1 0; min-width: min-content; overflow-wrap: normal; display: grid; } .names strong { font-size: var(--t4); }
  @media (min-width: 700px) { .names strong { font-size: var(--t3); } }
  .state { font-size: var(--t1); font-weight: 600; }
  .done .n { background: var(--perfect); color: var(--night); }
  .current { outline: 3px solid var(--present); } .current .n { background: var(--present); color: var(--night); }
</style>
