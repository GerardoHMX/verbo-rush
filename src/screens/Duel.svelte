<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import levels from '../../content/levels.json'
  import DuelCode from '../components/DuelCode.svelte'
  import Icon from '../components/Icon.svelte'
  import Invite from '../components/Invite.svelte'
  import ShareImage from '../components/ShareImage.svelte'
  import { today } from '../core/dates'
  import { clock, DUEL_MODES, DUEL_SIZES, DUEL_TENSES, duelResult, HARD_SECONDS, promptOf, TENSE_FAMILY, type DuelMode, type DuelResult, type DuelRound, type DuelTense } from '../core/duel'
  import { cleanCode, CODE_LENGTH, duelFrom, findCode, makeCode, readCode, type DuelSetup } from '../core/duelCode'
  import { recordAnswer } from '../core/mastery'
  import { playToday } from '../core/streak'
  import type { Form, Level, Verb } from '../core/types'
  import { label, playable, spoken } from '../core/verbs'
  import { feedback, tap } from '../feedback'
  import { t } from '../i18n'
  import { dropInvite, keepInvite } from '../invite'
  import { install } from '../install.svelte'
  import { drawDuel, duelText } from '../share'
  import { hush, speak } from '../speech/tts.svelte'
  import { app, go, persist } from '../state.svelte'

  /** Código que llega en el enlace, si lo hay. */
  let { code: invited = '' }: { code?: string } = $props()
  const profile = app.progress.profile
  let mode = $state<DuelMode>('normal')
  let level = $state<Level>(profile.level)
  let tenses = $state<DuelTense[]>([...DUEL_TENSES])
  let size = $state<number>(10)
  let named = $state(false)
  let typed = $state(untrack(() => invited))
  let code = $state('')

  let noCode = $state(false)
  const canPaste = 'readText' in (navigator.clipboard ?? {})

  let stage = $state<'invite' | 'setup' | 'intro' | 'ask' | 'right' | 'wrong' | 'end'>(untrack(() => readCode(invited)) ? 'invite' : 'setup')
  if (untrack(() => stage) === 'invite') untrack(() => keepInvite(cleanCode(invited)))
  let rounds = $state.raw<DuelRound[]>([])
  let r = $state(0)
  let i = $state(0)
  let rows = $state<{ tense: DuelTense; right: number; asked: number }[]>([])
  let picked = $state('')
  let missed = $state.raw<Verb[]>([])
  let result = $state.raw<DuelResult | null>(null)
  let wait: ReturnType<typeof setTimeout>
  /** Tiempo de las preguntas ya contestadas y de la que está en pantalla, en milisegundos. */
  let spent = $state(0)
  let running = $state(0)
  let since = 0
  const left = $derived(Math.max(0, HARD_SECONDS * 1000 - running))

  const each = (s: DuelSetup) => { const all = playable('pro', s.level).length; return s.size ? Math.min(s.size, all) : all }
  const count = (s: DuelSetup) => each(s) * s.tenses.length
  const friend = $derived(readCode(typed))
  const round = $derived(rounds[r] as DuelRound | undefined)
  const q = $derived(round?.questions[i])
  const right = $derived(rows.reduce((n, x) => n + x.right, 0))
  const asked = $derived(rows.reduce((n, x) => n + x.asked, 0))
  const longest = (text: string) => Math.max(...text.split(' ').map((w) => w.length))
  const focus = (el: HTMLElement) => el.focus()
  /** Forma que se apunta en el progreso, como en los demás juegos. */
  const FORMS: Partial<Record<DuelTense, Form>> = { present: 'third', past: 'past', participle: 'participle' }

  function toggle(x: DuelTense) {
    // Siempre queda al menos un tiempo.
    if (!tenses.includes(x)) tenses = [...tenses, x]
    else if (tenses.length > 1) tenses = tenses.filter((y) => y !== x)
  }
  /** Aceptar una invitación pasa a Pro. Quien aún no ha elegido ruta la elige al terminar. */
  function accept() {
    if (profile.onboarded && profile.route !== 'pro') { profile.route = 'pro'; persist() }
    start(typed)
  }
  async function paste() {
    const found = findCode(await navigator.clipboard.readText().catch(() => ''))
    noCode = !found
    if (found) typed = found
  }
  /** Con código se juega el mismo duelo; sin él, uno nuevo con lo elegido. */
  function start(from?: string) {
    dropInvite()
    if (from) ({ mode, level, tenses, size } = readCode(from)!)
    code = from ? cleanCode(from) : makeCode({ mode, level, tenses, size }, Math.random)
    rounds = duelFrom(code)
    rows = rounds.map(({ tense }) => ({ tense, right: 0, asked: 0 }))
    missed = []
    result = null
    r = i = spent = running = 0
    stage = 'intro'
  }
  function begin() {
    picked = ''
    running = 0
    since = Date.now()
    stage = 'ask'
  }
  // El reloj solo corre con una pregunta en pantalla: ni al ver la corrección ni entre rondas.
  $effect(() => {
    if (stage !== 'ask' || mode === 'easy') return
    const timer = setInterval(() => {
      running = Date.now() - since
      if (mode === 'hard' && running >= HARD_SECONDS * 1000) pick('')
    }, 100)
    return () => clearInterval(timer)
  })
  /** Sin valor, se acabó el tiempo: cuenta como fallo. */
  function pick(value: string) {
    if (stage !== 'ask' || !q) return
    picked = value
    spent += Date.now() - since
    running = 0
    const ok = value === q.answer
    rows[r].asked++
    if (ok) rows[r].right++
    else if (!missed.includes(q.verb)) missed = [...missed, q.verb]
    const form = FORMS[q.tense]
    // Quedarse sin tiempo no dice que no se sepa: no baja el progreso del verbo.
    if (form && value) {
      const verb = (app.progress.verbs[q.verb.id] ??= {})
      verb[form] = recordAnswer(verb[form], ok, today())
      persist()
    }
    stage = ok ? 'right' : 'wrong'
    feedback(stage, profile.sound)
    if (profile.sound) {
      if (q.tense === 'past' || q.tense === 'participle') speak(spoken(q.verb, q.tense))
      else speak(q.tense === 'infinitive' ? spoken(q.verb, 'base') : q.answer)
    }
    if (ok) wait = setTimeout(advance, 850)
    else if (mode === 'hard') wait = setTimeout(advance, 1800)
  }
  function advance() {
    clearTimeout(wait)
    // Con la app en segundo plano no se gastan más preguntas.
    if (document.hidden) { wait = setTimeout(advance, 400); return }
    if (i + 1 < round!.questions.length) { i++; begin() }
    else if (r + 1 < rounds.length) { r++; i = 0; stage = 'intro' }
    else finish()
  }
  function finish() {
    clearTimeout(wait)
    result = duelResult(level, mode, $state.snapshot(rows), spent)
    app.progress.streak = playToday(app.progress.streak, today())
    persist()
    feedback('end', profile.sound)
    stage = 'end'
  }
  function leave() {
    tap(profile.sound, 'close')
    dropInvite()
    go('')
  }
  onDestroy(() => { clearTimeout(wait); hush() })
</script>

{#snippet details()}{#if friend}{t('duel.friend', { mode: t(`duel.mode.${friend.mode}`).toLowerCase(), level: friend.level, tenses: friend.tenses.map((x) => t(`duel.tense.${x}`)).join(', '), n: count(friend) })}{/if}{/snippet}

{#if stage === 'invite'}
  <main class="page">
    <div class="top"><button class="iconbtn" aria-label={t('duel.exit')} onclick={leave}><Icon name="close" /></button><h1>{t('invite.title')}</h1></div>
    <p>{@render details()}</p>
    <p>{t('invite.same')}{#if profile.onboarded && profile.route !== 'pro'}{' '}{t('invite.pro')}{/if}</p>
    <button class="btn cut" onclick={accept}>{t('duel.join')}</button>
    {#if !install.inside}<Invite code={cleanCode(invited)} />{/if}
  </main>
{:else if stage === 'setup'}
  <main class="page">
    <div class="top"><button class="iconbtn" aria-label={t('duel.exit')} onclick={leave}><Icon name="close" /></button><h1>{t('duel.title')}</h1></div>
    <p>{t('duel.text')}</p>
    <section class="friend"><label for="code"><h2>{t('duel.have')}</h2></label>
      <div class="enter"><input id="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="ABC-234" bind:value={typed}
        onpaste={(e) => { const found = findCode(e.clipboardData?.getData('text') ?? ''); if (found) { e.preventDefault(); typed = found } }}>
        {#if canPaste}<button onclick={paste}><Icon name="copy" />{t('duel.paste')}</button>{/if}</div>
      <div aria-live="polite">
        {#if friend}<p>{@render details()}</p>
        {:else if cleanCode(typed).length >= CODE_LENGTH}<p>{t('duel.badCode')}</p>
        {:else if noCode}<p>{t('duel.noCode')}</p>{/if}
      </div>
      {#if friend}<button class="btn cut" onclick={accept}>{t('duel.join')}</button>{/if}
    </section>
    <h2 class="new">{t('duel.new')}</h2>
    <section><h3>{t('duel.mode')}</h3>
      <div class="chips three">{#each DUEL_MODES as m}<button aria-pressed={mode === m} onclick={() => { mode = m }}>{t(`duel.mode.${m}`)}</button>{/each}</div>
      <p class="muted" aria-live="polite">{t(`duel.modeText.${mode}`, { n: HARD_SECONDS })}</p></section>
    <section><h3>{t('duel.level')}</h3>
      <div class="chips five">{#each levels.levels as l}<button aria-pressed={level === l.id} onclick={() => { level = l.id as Level }}>{l.id}</button>{/each}</div></section>
    <section><h3>{t('duel.tenses')}</h3>
      <div class="chips">{#each DUEL_TENSES as x}<button aria-pressed={tenses.includes(x)} onclick={() => toggle(x)}>{t(`duel.tense.${x}`)}</button>{/each}</div></section>
    <section><h3>{t('duel.size')}</h3>
      <div class="chips four">{#each DUEL_SIZES as n}<button aria-pressed={size === n} onclick={() => { size = n }}>{n || t('duel.all')}</button>{/each}</div>
      <p class="muted">{t('duel.questions', { n: count({ mode, level, tenses, size }) })}. {t('duel.fair')}</p></section>
    <button class={['btn cut', { soft: friend }]} onclick={() => start()}>{t('duel.start')}</button>
  </main>
{:else if stage === 'end' && result}
  <main class="page end">
    <h1 tabindex="-1" {@attach focus}><span class="total">{result.right}</span> {t(result.right === 1 ? 'duel.right.one' : 'duel.right')} <span class="muted">{t('duel.of', { n: result.asked })}</span></h1>
    <p class="summary">{t('duel.upTo', { level: result.level, mode: t(`duel.mode.${result.mode}`).toLowerCase() })}{#if result.mode === 'normal'}<br>{t('duel.time')} <strong class="big">{clock(result.ms)}</strong>{/if}</p>
    <section>
      <h2>{t('duel.table')}</h2>
      <ul>{#each result.rows as row}
        <li><span class="tag {TENSE_FAMILY[row.tense] ?? ''}">{t(`duel.tense.${row.tense}`)}</span><span><strong class="big">{row.right}</strong> {t('duel.of', { n: row.asked })}</span></li>
      {/each}</ul>
      <DuelCode {code} />
      <button class="btn cut" onclick={() => start()}>{t('duel.again')}</button>
      <div class="two"><button class="btn soft cut" onclick={() => { stage = 'setup' }}>{t('duel.change')}</button><button class="btn soft cut" onclick={leave}>{t('result.end')}</button></div>
    </section>
    <section>
      <h2>{t('duel.image')}</h2>
      {#if profile.nickname}<label class="named"><input type="checkbox" bind:checked={named}><span>{t('awards.named')}</span></label>{/if}
      <ShareImage text={duelText(code)} draw={() => drawDuel(result!, code, profile.avatar, named ? profile.nickname : '')} alt={t('duel.imageAlt')} note={t('awards.privacy')} />
    </section>
    <section>
      <h2>{t('duel.review')}</h2>
      {#if missed.length}<ul class="review" lang="en">{#each missed as v}<li>{v.base}, {label(v, 'past')}, {label(v, 'participle')}</li>{/each}</ul>{:else}<p>{t('duel.clean')}</p>{/if}
    </section>
  </main>
{:else if round && q}
  <main class="game">
    <header>
      <!-- Con algo contestado, salir enseña el resultado: no se pierde lo hecho. -->
      <button class="iconbtn" aria-label={t(asked ? 'duel.stop' : 'duel.exit')} onclick={asked ? finish : leave}><Icon name="close" /></button>
      <p class="score"><strong class="big">{right}</strong> {t('duel.score')}</p>
      {#if mode === 'normal'}<p class="time big" role="timer" aria-label={t('duel.time')}>{clock(spent + running)}</p>
      {:else if mode === 'hard' && stage !== 'intro'}<p class="time big" role="timer" aria-label={t('play.seconds')}>{stage === 'ask' ? Math.ceil(left / 1000) : ''}</p>{/if}
      <p class="count">{i + 1} / {round.questions.length}</p>
    </header>
    <div class="bar"><div style="width: {(stage === 'intro' ? 0 : i + (stage === 'ask' ? 0 : 1)) / round.questions.length * 100}%"></div></div>
    {#if mode === 'hard' && stage !== 'intro'}<div class="bar left"><div style="width: {stage === 'ask' ? left / HARD_SECONDS / 10 : 0}%"></div></div>{/if}
    {#if stage === 'intro'}
      <div class="intro {TENSE_FAMILY[round.tense] ?? ''} cut">
        <p>{t('duel.round', { n: r + 1, total: rounds.length })}</p>
        <h1 tabindex="-1" {@attach focus}>{t(`duel.tense.${round.tense}`)}</h1>
        <p>{t(`duel.how.${round.tense}`)}</p>
      </div>
      {#if r === 0}<DuelCode {code} />{/if}
      <button class="btn cut" onclick={begin}>{t('duel.go')}</button>
    {:else}
      <div class="ask">
        <span class="tag {TENSE_FAMILY[round.tense] ?? ''}">{t(`duel.tense.${round.tense}`)}</span>
        {#if round.tense === 'infinitive'}<h1 class="es">{promptOf(q)}</h1>
        {:else}<h1 lang="en" style="--n: {q.verb.base.length}">{promptOf(q)}</h1><p class="muted">{label(q.verb, 'meaning')}</p>{/if}
      </div>
      <div class="answers">
        <div class="grid">
          {#each q.options as o (o)}
            <button class={['cut opt', { good: stage !== 'ask' && o === q.answer, bad: stage === 'wrong' && o === picked }]} lang="en" style="--n: {longest(o)}" aria-disabled={stage !== 'ask'} onclick={() => pick(o)}>
              {#if stage !== 'ask' && o === q.answer}<Icon name="check" />{:else if stage === 'wrong' && o === picked}<Icon name="close" />{/if}<span>{o}</span></button>
          {/each}
        </div>
        <div class="feedback" aria-live="polite">
          {#if stage === 'right'}<p class="big">{t('play.right')}</p>
          {:else if stage === 'wrong' && mode === 'hard'}<p class="big">{t(picked ? 'duel.wrong' : 'duel.timeUp')}</p>
          {:else if stage === 'wrong'}<button class="btn cut" {@attach focus} onclick={advance}>{t('duel.next')}</button>{/if}
        </div>
      </div>
    {/if}
  </main>
{/if}

<style>
  .top { display: flex; align-items: center; gap: 14px; } h1 { font-size: clamp(40px, 11.5vw, 68px); outline: none; }
  h3 { font-size: clamp(22px, 6.4vw, 30px); } .new { margin-top: 8px; }
  .friend { background: var(--panel); border: 2px solid var(--line); padding: 16px; } #code { width: 0; min-height: 60px; padding: 0 10px; background: var(--bg); border: 2px solid var(--muted); border-radius: 0; font: 800 clamp(26px, 8.6vw, 34px) 'Saira Condensed', 'Arial Narrow', sans-serif; letter-spacing: 1px; text-transform: uppercase; }
  .enter { display: flex; flex-wrap: wrap; gap: 8px; } .enter input { flex: 1 1 180px; } .enter button { flex: 0 1 auto; min-height: 52px; display: flex; align-items: center; gap: 8px; padding: 0 12px; background: var(--card); font-weight: 600; }
  section { display: grid; gap: 12px; align-content: start; } h2 { font-size: clamp(26px, 7.4vw, 36px); }
  .chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .five { grid-template-columns: repeat(5, 1fr); } .four { grid-template-columns: repeat(4, 1fr); }
  .chips button { min-height: 52px; background: var(--card); font-weight: 600; font-size: min(var(--t2), 4.6vw); } .chips [aria-pressed='true'] { background: var(--ink); color: var(--bg); }

  .game { min-height: 100dvh; max-width: 1040px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; padding: calc(12px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)); }
  header { display: flex; align-items: center; gap: 14px; } .score { flex: 1; font-weight: 600; } .score .big { font-size: 48px; vertical-align: -4px; } .count { font-weight: 600; color: var(--muted); }
  .bar { height: 8px; background: var(--card); } .bar div { height: 8px; background: var(--ink); transition: width .2s; }
  .left { margin-top: -8px; } .left div { background: #FF6B81; transition: none; }
  .time { font-size: 40px; line-height: 1; font-variant-numeric: tabular-nums; } .summary { font-weight: 600; } .summary .big { font-size: 44px; vertical-align: -3px; }
  .intro { --cut: 44px; flex: 1; background: var(--c, var(--lime)); color: var(--night); padding: 24px; display: grid; align-content: center; justify-items: center; text-align: center; gap: 12px; font-size: var(--t4); font-weight: 600; }
  .intro h1 { font-size: min(clamp(64px, 19vw, 150px), 20dvh); }
  .ask { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; }
  .ask h1 { font-size: min(clamp(64px, min(26vw, 15dvh), 170px), 170vw / var(--n, 1)); line-height: .98; padding-bottom: .1em; } .ask .es { font-size: clamp(38px, min(11vw, 9dvh), 76px); text-wrap: balance; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .opt { background: var(--card); min-height: clamp(64px, 11.5dvh, 120px); padding: 6px 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 800 min(clamp(26px, 8.6vw, 48px), (min(111vw, 1040px) - 104px) / var(--n, 1))/1.05 'Saira Condensed', 'Arial Narrow', sans-serif; }
  .opt :global(svg) { width: 22px; height: 22px; }
  .good { background: var(--perfect); color: var(--night); } .bad { background: var(--ink); color: var(--bg); text-decoration: line-through; }
  .feedback { min-height: 60px; margin-top: clamp(12px, 2.6dvh, 24px); text-align: center; } .feedback .big { font-size: clamp(36px, 10vw, 50px); }
  .feedback .btn { width: 100%; font-size: clamp(24px, 7.4vw, 36px); }

  .total { display: block; font-size: clamp(110px, 34vw, 170px); line-height: .85; } .end .muted { white-space: nowrap; }
  ul { list-style: none; margin: 0; padding: 0; } li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 2px solid var(--line); } li .big { font-size: 44px; vertical-align: -3px; }
  .review li { justify-content: flex-start; }
  .named { display: flex; align-items: center; gap: 12px; min-height: 48px; font-weight: 600; cursor: pointer; } .named input { width: 26px; height: 26px; margin: 0; flex: none; accent-color: var(--ink); }
  .two { display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; } .two .btn { font-size: clamp(24px, 6.6vw, 32px); padding-inline: 10px; }
  @media (min-width: 700px) { .end { grid-template-columns: 1fr 1fr; gap: 32px; } .end > h1, .summary { grid-column: 1 / -1; } .end section:nth-of-type(2) { grid-row: 3 / 5; grid-column: 2; } .chips { grid-template-columns: repeat(6, 1fr); } .three { grid-template-columns: repeat(3, 1fr); } .five { grid-template-columns: repeat(5, 1fr); } .four { grid-template-columns: repeat(4, 1fr); } }
</style>
