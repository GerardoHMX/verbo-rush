/* Página de presentación de Verbo Rush, sin dependencias. No guarda nada en el navegador. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const crea = (etiqueta, props = {}, ...hijos) => { const e = Object.assign(document.createElement(etiqueta), props); e.append(...hijos); return e; };

  // Voz del dispositivo, británica si la hay. Sin voz en inglés no salen los botones de escuchar.
  let voz = null;
  const elegirVoz = () => {
    const v = window.speechSynthesis?.getVoices().filter((x) => /^en/i.test(x.lang)) ?? [];
    voz = v.find((x) => /en[-_]gb/i.test(x.lang)) ?? v[0] ?? null;
    $$('[data-oir]').forEach((b) => { b.hidden = !voz; });
  };
  const decir = (texto) => { const u = new SpeechSynthesisUtterance(texto); u.voice = voz; u.lang = voz.lang; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  window.speechSynthesis?.addEventListener?.('voiceschanged', elegirVoz);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-oir]'); if (b && voz) decir(b.dataset.oir); });

  // --- Partida de la portada: [base, pasado, participio, español, casilla que falta, opciones falsas]
  const RONDAS = [
    ['go', 'went', 'gone', 'ir', 2, ['goed', 'went', 'going']],
    ['eat', 'ate', 'eaten', 'comer', 1, ['eated', 'eaten', 'eats']],
    ['write', 'wrote', 'written', 'escribir', 2, ['writed', 'wrote', 'writes']],
    ['think', 'thought', 'thought', 'pensar', 1, ['thinked', 'thinks', 'thinking']],
    ['swim', 'swam', 'swum', 'nadar', 1, ['swimmed', 'swum', 'swims']],
  ];
  const NOMBRES = ['Base', 'Pasado', 'Participio'], COLOR = ['', 'var(--past)', 'var(--perfect)'];
  const juego = $('#juego');
  let ronda, puntos, combo, aciertos;

  const pintarRonda = (enfocar) => {
    const [base, pasado, participio, es, falta, falsas] = RONDAS[ronda];
    const formas = [base, pasado, participio], buena = formas[falta];
    const opciones = [...falsas];
    opciones.splice((ronda * 3 + 1) % 4, 0, buena);
    const eco = crea('div', { className: 'eco' }, crea('span', { textContent: `Pregunta ${ronda + 1} de ${RONDAS.length}` }));
    eco.setAttribute('aria-live', 'polite');
    const casillas = formas.map((f, i) => {
      const d = crea('div', { className: i === falta ? 'activa' : '' }, crea('span', { textContent: NOMBRES[i] }), crea('b', { textContent: i === falta ? '?' : f, lang: 'en' }));
      if (i === falta) d.style.setProperty('--c', COLOR[i]);
      return d;
    });
    const botones = opciones.map((o) => crea('button', { type: 'button', className: 'cut', textContent: o, lang: 'en' }));
    let hecho = false;
    botones.forEach((b) => b.addEventListener('click', () => {
      if (hecho) return;
      hecho = true;
      const bien = b.textContent === buena;
      if (bien) { combo++; aciertos++; puntos += 10 * Math.min(combo, 5); } else combo = 0;
      botones.forEach((x) => { x.setAttribute('aria-disabled', 'true'); if (x.textContent === buena) x.classList.add('si'); });
      if (!bien) b.classList.add('no');
      casillas[falta].lastChild.textContent = buena;
      $('#puntos').textContent = puntos; $('#combo').textContent = `x${combo}`;
      const sigue = crea('button', { type: 'button', className: 'btn cut', textContent: ronda + 1 < RONDAS.length ? 'Seguir' : 'Ver resultado' });
      sigue.addEventListener('click', () => { ronda++; if (ronda < RONDAS.length) pintarRonda(true); else pintarFinal(); });
      const frase = crea('span', { textContent: bien ? '¡Bien! ' : 'Se dice ' }, crea('span', { lang: 'en', textContent: formas.join(', ') }));
      eco.replaceChildren(frase, sigue);
      sigue.focus({ preventScroll: true });
    }));
    const marcador = crea('div', { className: 'marcador' },
      crea('div', {}, crea('b', { id: 'puntos', textContent: puntos }), 'puntos'),
      crea('div', {}, crea('b', { id: 'combo', textContent: `x${combo}` }), 'combo'));
    juego.replaceChildren(marcador, crea('p', { className: 'pregunta' }, '¿Qué forma falta de ', crea('span', { lang: 'en', textContent: base }), `, «${es}»?`),
      crea('div', { className: 'formas' }, ...casillas), crea('div', { className: 'opciones' }, ...botones), eco);
    if (enfocar) botones[0].focus({ preventScroll: true });
  };
  const pintarFinal = () => {
    const otra = crea('button', { type: 'button', className: 'otra', textContent: 'Jugar otra vez aquí' });
    otra.addEventListener('click', () => { empezar(); juego.querySelector('.opciones button').focus({ preventScroll: true }); });
    const jugar = crea('a', { className: 'btn cut', href: '../', textContent: 'Seguir en la app' });
    juego.replaceChildren(crea('div', { className: 'final' }, crea('p', { className: 't', textContent: `${puntos} puntos` }),
      crea('p', { textContent: `${aciertos} de ${RONDAS.length} aciertos. En la app, los verbos que fallas vuelven a salir otro día.` }), jugar, otra));
    jugar.focus({ preventScroll: true });
  };
  function empezar() { ronda = puntos = combo = aciertos = 0; pintarRonda(false); }
  empezar();

  // --- Modos: pestañas con captura
  const pestanas = $$('.lista [role=tab]'), visor = $('.visor'), foto = $('.visor img');
  const elegir = (p) => {
    pestanas.forEach((x) => { x.setAttribute('aria-selected', x === p); x.tabIndex = x === p ? 0 : -1; });
    visor.style.setProperty('--c', p.style.getPropertyValue('--c'));
    visor.setAttribute('aria-labelledby', p.id);
    foto.src = `img/${p.dataset.img}.webp`; foto.alt = p.dataset.alt;
  };
  pestanas.forEach((p, i) => {
    p.addEventListener('click', () => elegir(p));
    p.addEventListener('keydown', (e) => {
      const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!paso) return;
      e.preventDefault();
      const n = pestanas[(i + paso + pestanas.length) % pestanas.length]; elegir(n); n.focus();
    });
  });

  // --- Familias de irregulares
  const FAMILIAS = {
    iau: [['sing', 'sang', 'sung'], ['swim', 'swam', 'swum'], ['drink', 'drank', 'drunk'], ['begin', 'began', 'begun']],
    ought: [['buy', 'bought', 'bought'], ['bring', 'brought', 'brought'], ['think', 'thought', 'thought'], ['fight', 'fought', 'fought']],
    aaa: [['cut', 'cut', 'cut'], ['put', 'put', 'put'], ['hit', 'hit', 'hit'], ['let', 'let', 'let']],
    ew: [['know', 'knew', 'known'], ['fly', 'flew', 'flown'], ['grow', 'grew', 'grown'], ['draw', 'drew', 'drawn']],
    aba: [['come', 'came', 'come'], ['run', 'ran', 'run'], ['become', 'became', 'become'], ['overcome', 'overcame', 'overcome']],
    en: [['eat', 'ate', 'eaten'], ['give', 'gave', 'given'], ['take', 'took', 'taken'], ['write', 'wrote', 'written']],
  };
  const OIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9c1.500 2 1.500 4 0 6"/></svg>';
  const familia = (clave) => {
    $$('.trucos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === clave));
    $('.tabla tbody').replaceChildren(...FAMILIAS[clave].map((v) => {
      const oir = crea('button', { type: 'button', className: 'ico', innerHTML: OIR });
      oir.dataset.oir = v.join(', '); oir.setAttribute('aria-label', `Escuchar ${v.join(', ')}`);
      const celdas = v.map((f, i) => { const s = crea('span', { textContent: f, lang: 'en' }); s.style.setProperty('--c', ['transparent', ...COLOR.slice(1)][i]); return crea('td', {}, s); });
      return crea('tr', {}, ...celdas, crea('td', { className: 'oir' }, oir));
    }));
    elegirVoz();
  };
  $$('.trucos button').forEach((b) => b.addEventListener('click', () => familia(b.dataset.f)));
  familia('iau');

  // --- Compartir: menú del dispositivo o, si no hay, enlaces
  const URL_PAGINA = 'https://gerardohmx.github.io/verbo-rush/conoce/', TEXTO = 'Verbo Rush: aprende los verbos en inglés jugando. Gratis y sin cuenta.';
  const u = encodeURIComponent(URL_PAGINA), x = encodeURIComponent(TEXTO), hoja = $('#compartir');
  const REDES = { whatsapp: `https://wa.me/?text=${x}%20${u}`, telegram: `https://t.me/share/url?url=${u}&text=${x}`, facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`, email: `mailto:?subject=Verbo%20Rush&body=${x}%20${u}` };
  $$('[data-red]').forEach((a) => { a.href = REDES[a.dataset.red]; });
  $('#enlace').value = URL_PAGINA;
  $$('[data-compartir]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) try { await navigator.share({ title: 'Verbo Rush', text: TEXTO, url: URL_PAGINA }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    hoja.showModal();
  }));
  hoja.addEventListener('click', (e) => { if (e.target === hoja) hoja.close(); });
  $('#copiar').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(URL_PAGINA); e.target.textContent = 'Copiado'; } catch { $('#enlace').select(); }
    setTimeout(() => { e.target.textContent = 'Copiar'; }, 2000);
  });
})();
