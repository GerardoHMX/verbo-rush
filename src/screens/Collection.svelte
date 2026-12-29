<script module lang="ts">
  // Se conserva al abrir una ficha y volver.
  const f = $state({ text: '', type: '', pattern: '', level: '', medal: '', sort: 'pattern' as 'pattern' | 'az' | 'misses' })
</script>
<script lang="ts">
  import levels from '../../content/levels.json'
  import { app } from '../state.svelte'
  import Drawing from '../components/Drawing.svelte'
  import MedalTag from '../components/Medal.svelte'
  import { MEDALS, verbMedal, verbMisses } from '../core/mastery'
  import { label, verbsFor } from '../core/verbs'
  import { t, type Key } from '../i18n'

  const route = $derived(app.progress.profile.route)
  const all = $derived(verbsFor(route).map((v) => ({
    v, medal: verbMedal(app.progress.verbs[v.id], route), misses: verbMisses(app.progress.verbs[v.id]),
  })))
  const ORDER = ['aaa', 'aba', 'abb', 'abb-t', 'ought', 'iau', 'u', 'ew', 'en', 'unique', 'regular']
  const patterns = $derived(ORDER.filter((p) => all.some((x) => x.v.pattern === p)))
  const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const shown = $derived.by(() => {
    const text = plain(f.text.trim())
    const az = (a: (typeof all)[0], b: (typeof all)[0]) => (a.v.base < b.v.base ? -1 : 1)
    return all.filter(({ v, medal }) =>
      (!text || [v.base, ...v.past, ...v.participle, ...v.translation].some((w) => plain(w).includes(text))) &&
      (!f.type || v.type === f.type) && (!f.pattern || v.pattern === f.pattern) &&
      (!f.level || v.level === f.level) && (!f.medal || medal === f.medal),
    ).sort((a, b) => f.sort === 'misses' ? b.misses - a.misses || az(a, b)
      : f.sort === 'az' ? az(a, b) : ORDER.indexOf(a.v.pattern) - ORDER.indexOf(b.v.pattern) || az(a, b))
  })
  const groups = $derived(f.sort === 'pattern'
    ? patterns.map((p) => ({ title: t(`pattern.${p}` as Key), items: shown.filter((x) => x.v.pattern === p) })).filter((g) => g.items.length)
    : [{ title: '', items: shown }])
  const clear = () => Object.assign(f, { text: '', type: '', pattern: '', level: '', medal: '' })
</script>

<div class="page">
  <h1>{t('nav.collection')}</h1>
  <div class="filters">
    <input id="q" type="search" placeholder={t('collection.search')} aria-label={t('collection.search')} bind:value={f.text}>
    <label>{t('collection.sort')}<select id="sort" bind:value={f.sort}>
      {#each ['pattern', 'az', 'misses'] as const as s}<option value={s}>{t(`sort.${s}`)}</option>{/each}</select></label>
    <label>{t('collection.type')}<select id="type" bind:value={f.type}><option value="">{t('collection.all')}</option>
      {#each ['irregular', 'regular'] as const as x}<option value={x}>{t(`type.${x}`)}</option>{/each}</select></label>
    <label>{t('collection.pattern')}<select id="pattern" bind:value={f.pattern}><option value="">{t('collection.all')}</option>
      {#each patterns as p}<option value={p}>{t(`pattern.${p}` as Key)}</option>{/each}</select></label>
    <label>{t('collection.level')}<select id="level" bind:value={f.level}><option value="">{t('collection.all')}</option>
      {#each levels.levels as l}<option value={l.id}>{l.id}, {l.name.toLowerCase()}</option>{/each}</select></label>
    <label>{t('collection.medal')}<select id="medal" bind:value={f.medal}><option value="">{t('collection.all')}</option>
      {#each MEDALS as m}<option value={m}>{t(`medal.${m}`)}</option>{/each}</select></label>
  </div>
  <p class="muted" role="status">{shown.length === 1 ? t('collection.count.one') : t('collection.count', { n: shown.length })}</p>
  {#each groups as g (g.title)}
    <section>
      {#if g.title}<h2>{g.title}</h2>{/if}
      <ul>
        {#each g.items as { v, medal } (v.id)}
          <li><a href="#/verbo/{v.id}">
            {#if route === 'explorer'}<Drawing verb={v} size={48} />{/if}
            <span class="forms" lang="en"><strong class="big">{v.base}</strong><span>{label(v, 'past')}, {label(v, 'participle')}</span></span>
            <span class="side"><span class="muted">{label(v, 'meaning')}</span>{#if medal === 'new'}<span class="muted">{v.level}</span>{:else}<MedalTag {medal} />{/if}</span>
          </a></li>
        {/each}
      </ul>
    </section>
  {/each}
  {#if !shown.length}<p>{t('collection.empty')}</p><button class="btn soft cut" onclick={clear}>{t('collection.clear')}</button>{/if}
</div>

<style>
  .filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
  input { grid-column: 1 / -1; }
  input, select { width: 100%; min-height: 48px; padding: 0 12px; background: var(--panel); border: 2px solid var(--line); border-radius: 0; }
  label { display: grid; gap: 4px; font-size: var(--t1); font-weight: 600; }
  select { font-size: var(--t2); font-weight: 400; }
  ul { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); }
  a { background: var(--panel); min-height: 76px; padding: 10px 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; text-decoration: none; height: 100%; }
  .forms { flex: 2 1 0; min-width: min-content; overflow-wrap: normal; display: grid; gap: 4px; }
  .forms .big { font-size: clamp(30px, 9vw, 38px); }
  .side { flex: 1 1 0; min-width: min-content; overflow-wrap: normal; display: grid; gap: 4px; justify-items: end; text-align: right; }
</style>
