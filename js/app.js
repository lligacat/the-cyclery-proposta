/* Aplicació de la botiga: rutes, catàleg, fitxa, cistella, comanda i cites.
   Sense dependències. L'estat (cistella, preferits, comparador) viu al navegador. */
(function () {
  'use strict';
  const { BOTIGA, BOTIGUES, CATEGORIES, BICIS, EQUIP, SERVEIS, PRODUCTES } = window.DADES;
  const { PRODUCTE: FOTO_P, GRUPS, CATEGORIA: FOTO_CAT, VIDEOS, img, video } = window.FOTOS;
  const OFICIALS = window.FOTOS_OFICIALS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = (n) => new Intl.NumberFormat('ca-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
  const perId = (id) => PRODUCTES.find((p) => p.id === id);
  const pla = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- estat ---------- */
  const llegir = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const desar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
  let cistella = llegir('tc_cistella').filter((i) => perId(i.id));
  let favs = llegir('tc_favs').filter(perId);
  let comparar = llegir('tc_comparar').filter(perId);
  let ultimaComanda = null;
  const tria = {}; // color triat per producte
  const cercador = { terreny: null, pressupost: null, motor: null };

  /* ---------- icones ---------- */
  const ICONES = {
    cor: '<path d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11Z"/>',
    fletxa: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    enrere: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.500a12 12 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>',
    pin: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.500C5 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    pausa: '<path d="M9 6v12M15 6v12"/>',
    play: '<path d="M8 5.500v13l10-6.500Z"/>',
  };
  const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
  const mes = (text, href) => `<a class="seguir" href="${href}">${text} ${ico('fletxa')}</a>`;

  /* ---------- horari ---------- */
  const DIES = ['Diumenge', 'Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte'];
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const botigaPer = (id) => BOTIGUES.find((b) => b.id === id) || BOTIGUES[0];
  const tel = (n) => `+34${n.replace(/\s/g, '')}`;
  function estatBotiga(botiga, ara = new Date()) {
    const d = ara.getDay(), m = ara.getHours() * 60 + ara.getMinutes();
    const oberta = botiga.horari[d].find(([a, z]) => m >= a && m < z);
    if (oberta) return { obert: true, text: `Obert ara, fins a les ${hhmm(oberta[1])}` };
    for (let i = 0; i < 8; i++) {
      const dia = (d + i) % 7;
      const seg = botiga.horari[dia].find(([a]) => i > 0 || a > m);
      if (seg) {
        const quan = i === 0 ? 'avui' : i === 1 ? 'demà' : DIES[dia].toLowerCase();
        return { obert: false, text: `Tancat. Obrim ${quan} a les ${hhmm(seg[0])}` };
      }
    }
    return { obert: false, text: 'Tancat' };
  }
  const pillEstat = (botiga) => { const e = estatBotiga(botiga); return `<span class="estat ${e.obert ? 'obert' : ''}">${e.text}</span>`; };
  // «Dl–Dv 12:00–20:00»: agrupa els dies seguits que fan el mateix horari
  function horariCurt(botiga) {
    const curts = ['Dg', 'Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds'];
    const grups = [];
    [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
      const h = botiga.horari[d].map(([a, z]) => `${hhmm(a)}–${hhmm(z)}`).join(' · ') || 'Tancat';
      const ultim = grups[grups.length - 1];
      if (ultim && ultim.h === h) ultim.fins = d; else grups.push({ des: d, fins: d, h });
    });
    return grups.map((g) => `<li><span>${curts[g.des]}${g.fins !== g.des ? `–${curts[g.fins]}` : ''}</span><b>${g.h}</b></li>`).join('');
  }

  /* ---------- fotos de producte ---------- */
  function fotosDe(p) {
    if (OFICIALS[p.id]?.length) return OFICIALS[p.id].map((src) => ({ src, tipus: 'oficial' }));
    if (p.classe === 'equip') return [{ k: GRUPS[p.grup][0], tipus: 'ambient' }];
    return FOTO_P[p.id].map((f) => ({ k: f.k, tipus: f.m ? 'orientativa' : 'ambient' }));
  }
  const NOM_TIPUS = { orientativa: 'Foto orientativa', ambient: 'Foto d’ambient', oficial: '' };
  function foto(p, i = 0, opts = {}) {
    const f = fotosDe(p)[i];
    if (f.src) return `<img src="${esc(f.src)}" alt="${esc(p.nom)}" class="oficial" ${opts.eager ? '' : 'loading="lazy"'}>`;
    return img(f.k, { sizes: '(max-width: 700px) 100vw, 33vw', max: 1200, ...opts });
  }
  const etiquetaFoto = (p, i = 0) => { const t = NOM_TIPUS[fotosDe(p)[i].tipus]; return t ? `<span class="et-foto">${t}</span>` : ''; };

  const punts = (p) => p.colors.map((c) => `<i style="--c1:${c.c[0]};--c2:${c.c[1] || c.c[0]}" title="${c.nom}"></i>`).join('');
  const resum = (p) => (p.classe === 'bici'
    ? [p.spec.quadre.split(',')[0], /per confirmar/i.test(p.spec.transmissio) ? p.spec.us : p.spec.transmissio].join(' · ')
    : p.grup);

  function targeta(p) {
    const fav = favs.includes(p.id);
    return `<article class="targeta">
      <div class="t-foto">
        <a href="#/producte/${p.id}" tabindex="-1" aria-hidden="true">${foto(p)}</a>
        <button type="button" class="fav" data-a="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="Desa ${esc(p.nom)} a preferits">${ico('cor')}</button>
        ${etiquetaFoto(p)}
      </div>
      <div class="t-cos">
        <p class="t-sobre">${p.motor ? 'Turbo · elèctrica' : p.classe === 'bici' ? CATEGORIES.find((c) => c.id === p.cat).nom : p.grup}</p>
        <h3><a href="#/producte/${p.id}">${esc(p.nom)}</a></h3>
        <p class="t-resum">${esc(p.classe === 'bici' ? resum(p) : p.text)}</p>
        <div class="t-peu"><strong>${eur(p.preu)}</strong><span class="punts" aria-label="${p.colors.length} colors">${punts(p)}</span></div>
        ${p.classe === 'bici' ? `<label class="t-comp"><input type="checkbox" data-a="comparar" data-id="${p.id}" ${comparar.includes(p.id) ? 'checked' : ''}> Compara</label>` : ''}
      </div>
    </article>`;
  }
  const graella = (llista, cls = '') => `<div class="graella ${cls}">${llista.map(targeta).join('')}</div>`;

  function carril(titol, llista, enllaç) {
    return `<section class="bloc carril">
      <div class="ample cap"><h2>${titol}</h2><div class="fletxes">${enllaç || ''}
        <button type="button" data-a="carril" data-d="-1" aria-label="Anteriors">${ico('enrere')}</button>
        <button type="button" data-a="carril" data-d="1" aria-label="Següents">${ico('fletxa')}</button></div></div>
      <div class="carril-pista" tabindex="0" aria-label="${titol}">${llista.map(targeta).join('')}</div>
    </section>`;
  }

  /* ---------- inici ---------- */
  const DIAPOS = [
    { v: 'turbo', nom: 'Turbo', titol: 'Arriba més lluny', text: 'Les elèctriques d’Specialized: muntanya, carretera, gravel i ciutat. A Sant Fruitós i a Vic.', href: '#/botiga?cat=electriques', boto: 'Veure les e-bikes' },
    { v: 'enduro', nom: 'Enduro', titol: 'Enduro amb motor', text: 'Turbo Levo: puja amb assistència i guarda les forces per a la baixada.', href: '#/botiga?q=Turbo%20Levo', boto: 'Veure la Turbo Levo' },
    { v: 'muntanya', nom: 'Muntanya', titol: 'On s’acaba l’asfalt', text: 'Stumpjumper, Epic, Chisel i Rockhopper.', href: '#/botiga?cat=muntanya', boto: 'Bicicletes de muntanya' },
  ];
  let diapo = 0, rellotge = null;
  // un sol interruptor per a tot el que es mou: carrusel i vídeos
  let aturat = calm || Boolean(navigator.connection?.saveData);

  const botoPausa = () => `<button type="button" class="pausa" data-a="pausa" aria-label="${aturat ? 'Reprèn' : 'Atura'} el moviment">${ico(aturat ? 'play' : 'pausa')}</button>`;

  const visibles = new Set();
  function actualitzaVideos() {
    $$('video.vid').forEach((v) => {
      const d = v.closest('.diapo');
      if (!aturat && visibles.has(v) && (!d || d.classList.contains('activa'))) {
        if (!v.src) { v.muted = true; v.src = window.innerWidth <= 700 ? v.dataset.petit : v.dataset.src; }
        v.play().catch(() => { /* el navegador no deixa reproduir: queda la imatge fixa */ });
      } else if (!v.paused) v.pause();
    });
  }
  // vídeos retallats (data-tall="inici,final,velocitat"): es repeteix només aquest tros
  const retalla = (ev) => {
    const v = ev.target;
    if (!v.dataset?.tall) return;
    const [inici, final, velocitat] = v.dataset.tall.split(',').map(Number);
    if (ev.type === 'loadedmetadata' || v.currentTime >= final || v.currentTime < inici - 0.3) v.currentTime = inici;
    v.playbackRate = velocitat;
  };
  ['loadedmetadata', 'timeupdate'].forEach((t) => document.addEventListener(t, retalla, true));

  const vigilant = new IntersectionObserver((entrades) => {
    entrades.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
    actualitzaVideos();
  }, { threshold: 0.15 });

  function vaDiapo(i) {
    diapo = (i + DIAPOS.length) % DIAPOS.length;
    $$('.diapo').forEach((d, k) => { d.classList.toggle('activa', k === diapo); d.inert = k !== diapo; });
    $$('.indicadors button[data-i]').forEach((b, k) => b.setAttribute('aria-current', k === diapo));
    actualitzaVideos();
  }
  function programa() {
    clearInterval(rellotge);
    const h = $('.heroi');
    if (!h) return;
    h.classList.toggle('aturat', aturat);
    if (!aturat) rellotge = setInterval(() => { if (!document.hidden) vaDiapo(diapo + 1); }, 7000);
  }

  /* ---------- elèctriques ---------- */
  const FAMILIES_E = [
    ['Turbo Levo', 'Muntanya', 'L’e-MTB per pujar més i baixar millor.', 'sender'],
    ['Turbo Creo', 'Carretera i gravel', 'Assistència discreta per aguantar la roda del grup.', 'ascens'],
    ['Turbo Vado', 'Ciutat i trajectes', 'Equipada per anar a la feina sense arribar suat.', 'piramide'],
    ['Turbo Como', 'Passeig', 'Accés baix, posició dreta i molta comoditat.', 'passeig'],
  ];
  const famíliesE = () => `<div class="families">${FAMILIES_E.map(([n, us, x, k]) => `<a href="#/botiga?q=${encodeURIComponent(n)}">
      ${img(k, { sizes: '(max-width: 700px) 80vw, 25vw', alt: '', max: 1200 })}
      <div><p>${us}</p><h3>${n}</h3><span>${x}</span><b>des de ${eur(Math.min(...deGamma(n).map((p) => p.preu)))} ${ico('fletxa')}</b></div></a>`).join('')}</div>`;

  function vTurbo() {
    const totes = BICIS.filter((p) => p.motor).sort((a, z) => z.preu - a.preu);
    return `<section class="turbo">
      <div class="franja">
        ${video('corriol')}
        <div class="ample"><div class="franja-text">
          <h2 class="gegant">Turbo</h2>
          <p>Les e-bikes d’Specialized, el nostre terreny. Puges més, vas més lluny i tornes amb ganes de repetir.</p>
          <div class="accions"><a class="boto blanc" href="#/botiga?cat=electriques">Totes les elèctriques</a><a class="boto fantasma" href="#/contacte">Vine a veure-les</a></div>
        </div></div>
        ${botoPausa()}
      </div>
      <div class="ample turbo-cos">
        <div class="cap"><h2>Quina Turbo és la teva?</h2></div>
        ${famíliesE()}
        <div class="turbo-serveis">
          ${[['T’ajudem a triar', 'On rodaràs, quants quilòmetres i quin desnivell: amb això et recomanem la teva.', '#/contacte'], ['Diagnosi al taller', 'Revisió mecànica i del sistema Turbo, amb programari al dia.', '#/taller'], ['Ajustada a tu', 'Amb Body Geometry Fit, també les elèctriques es mesuren.', '#/fit']]
    .map(([t, x, h]) => `<a href="${h}"><h3>${t}</h3><p>${x}</p>${ico('fletxa')}</a>`).join('')}
        </div>
      </div>
    </section>
    ${carril('Elèctriques a la botiga', totes, mes('Veure-les totes', '#/botiga?cat=electriques'))}`;
  }

  const GAMMA = [
    ['Turbo Levo', 'E-bike de muntanya', 'sender'], ['Turbo Creo', 'E-bike de carretera i gravel', 'ascens'], ['Turbo Vado', 'E-bike de ciutat', 'piramide'], ['Turbo Como', 'E-bike de passeig', 'passeig'],
    ['Tarmac', 'La de competició', 'vermella'], ['Aethos', 'La lleugera', 'sworksFlota'], ['Roubaix', 'La de gran fons', 'capvespre'], ['Allez', 'La primera de carretera', 'allezVermella'],
    ['Diverge', 'El gravel d’aventura', 'bikepacking'], ['Crux', 'El gravel de cursa', 'cruxCamp'], ['Epic', 'El XC', 'salt'], ['Stumpjumper', 'El trail', 'arbre'],
    ['Rockhopper', 'Per començar a la muntanya', 'rigida'], ['Sirrus', 'Les urbanes', 'trajecte'],
  ];
  const deGamma = (n) => BICIS.filter((p) => p.nom.includes(n));

  function vInici() {
    const seleccio = ['tarmac-sl8-pro', 's-works-aethos-2', 'stumpjumper-15-comp', 'crux-expert', 'allez', 's-works-stumpjumper-15', 'diverge-4-sport-carbon'].map(perId);
    return `
    <section class="heroi" aria-roledescription="carrusel" aria-label="Destacats">
      ${DIAPOS.map((d, i) => `<div class="diapo ${i === diapo ? 'activa' : ''}" ${i === diapo ? '' : 'inert'}>
        ${d.v ? video(d.v) : img(d.k, { eager: true, alt: '' })}
        <div class="diapo-text ample">
          <${i === 0 ? 'h1' : 'h2'} class="gegant">${d.titol}</${i === 0 ? 'h1' : 'h2'}>
          <p>${d.text}</p>
          <div class="accions"><a class="boto blanc" href="${d.href}">${d.boto}</a><a class="boto fantasma" href="#/taller">Demana hora</a></div>
        </div>
      </div>`).join('')}
      <div class="indicadors ample">
        ${DIAPOS.map((d, i) => `<button type="button" data-a="diapo" data-i="${i}" aria-current="${i === diapo}"><span></span>${d.nom}</button>`).join('')}
        ${botoPausa()}
      </div>
    </section>

    ${vTurbo()}

    <section class="bloc ample manifest">
      <p class="frase">Botiga especialitzada Specialized, amb casa a Sant Fruitós, Vic i Tona. Fa més de vint anys que posem la gent a sobre de la bici que li toca.</p>
      <div class="pilars">
        ${[['Talla i assessorament', 'T’escoltem, et mesurem i et recomanem. Sense pressa.', '#/contacte'], ['Body Geometry Fit', 'La posició ajustada al teu cos, amb estudi biomecànic.', '#/fit'], ['Taller propi', 'Muntatge, manteniment i diagnosi de les Turbo.', '#/taller'], ['Recollida a la botiga', 'Compra en línia i te l’emportes muntada i a punt.', '#/botiga']]
    .map(([t, x, h]) => `<a href="${h}"><h3>${t}</h3><p>${x}</p>${ico('fletxa')}</a>`).join('')}
      </div>
    </section>

    <section class="mosaic" aria-label="Categories">
      ${[['electriques', 'sender', 'gran'], ['carretera', 'port', 'gran'], ['muntanya', 'dh2', ''], ['gravel', 'bikepacking', ''], ['urbanes', 'piramide', ''], ['infantils', 'petit', 'ample-2']].map(([id, k, cls]) => {
    const c = CATEGORIES.find((x) => x.id === id);
    return `<a class="rajola ${cls}" href="#/botiga?cat=${id}">${img(k, { sizes: cls ? '50vw' : '33vw', alt: '' })}<div><h2>${c.nom}</h2><p>${c.text}</p><span class="seguir">Comprar ${ico('fletxa')}</span></div></a>`;
  }).join('')}
      <a class="rajola totes" href="#/botiga"><div><h2>Tota la col·lecció</h2><p>${BICIS.length} bicicletes al catàleg.</p><span class="seguir">Veure-les ${ico('fletxa')}</span></div></a>
    </section>

    <section class="sworks">
      <div class="sworks-foto">${img('sworksDetall', { sizes: '(max-width: 900px) 100vw, 60vw' })}</div>
      <div class="sworks-text">
        <h2 class="gegant">S-Works</h2>
        <p>El nivell més alt d’Specialized. Quadres de carboni de primera línia i muntatges de competició, amb l’assessorament de qui els coneix.</p>
        <ul>${['s-works-aethos-2', 's-works-stumpjumper-15'].map(perId).map((p) => `<li><a href="#/producte/${p.id}"><span>${p.nom}</span><b>${eur(p.preu)}</b>${ico('fletxa')}</a></li>`).join('')}</ul>
        <a class="boto blanc" href="#/contacte">Parla amb nosaltres</a>
      </div>
    </section>

    ${carril('Selecció de la botiga', seleccio, mes('Veure-ho tot', '#/botiga'))}

    <section class="bloc gamma">
      <div class="ample gamma-in">
        <div>
          <h2>La gamma Specialized</h2>
          <ul>${GAMMA.map(([n, x, k], i) => `<li><a href="#/botiga?q=${encodeURIComponent(n)}" data-foto="${k}" ${i === 0 ? 'class="activa"' : ''}><strong>${n}</strong><span>${x}</span><b>des de ${eur(Math.min(...deGamma(n).map((p) => p.preu)))}</b></a></li>`).join('')}</ul>
        </div>
        <div class="gamma-foto" id="gammaFoto">${img(GAMMA[0][2], { sizes: '45vw' })}</div>
      </div>
    </section>

    <section class="franja fit">
      ${img('sworksCorredor', { alt: '' })}
      <div class="ample"><div class="franja-text">
        <h2 class="gegant">La bici s’ajusta a tu</h2>
        <p>Body Geometry Fit: mesurem com et mous i adaptem selló, cales i manillar. Menys molèsties, més comoditat i més força.</p>
        <a class="boto blanc" href="#/fit">Reserva l’estudi</a>
      </div></div>
    </section>

    <section class="franja taller dreta">
      ${video('taller')}
      <div class="ample"><div class="franja-text">
        <h2 class="gegant">El nostre taller</h2>
        <p>Des d’un ajust de canvi fins a la diagnosi de la teva Turbo. Tria servei, dia i hora des d’aquí.</p>
        <a class="boto blanc" href="#/taller">Demana hora</a>
      </div></div>
      ${botoPausa()}
    </section>

    <section class="bloc ample">
      <div class="cap"><h2>Equipament</h2>${mes('Tot l’equipament', '#/botiga?cat=equipament')}</div>
      <div class="equip-rajoles">
        ${[['Cascos', 'cascos'], ['Sabatilles', 'sabates'], ['Rodes i cobertes', 'sworksRodes'], ['Roba', 'mallot']].map(([g, k]) => `<a href="#/botiga?cat=equipament&grup=${encodeURIComponent(g)}">${img(k, { sizes: '(max-width: 700px) 50vw, 25vw', alt: '', max: 1200 })}<span>${g}</span></a>`).join('')}
      </div>
    </section>

    <section class="trobador-fons"><div class="ample bloc" id="cercadorBici">${vCercadorBici()}</div></section>

    ${vVisita()}`;
  }

  function resultatsCercador() {
    const { terreny, pressupost, motor } = cercador;
    if (!terreny && !pressupost && motor === null) return null;
    return BICIS.filter((p) => {
      if (terreny === 'ciutat' && !(p.cat === 'urbanes' || p.tipus === 'ecity' || p.tipus === 'ecomo')) return false;
      if (terreny === 'carretera' && !(p.cat === 'carretera' || p.tipus === 'eroad')) return false;
      if (terreny === 'muntanya' && !(p.cat === 'muntanya' || p.tipus === 'emtb')) return false;
      if (terreny === 'gravel' && !(p.cat === 'gravel' || p.tipus === 'eroad')) return false;
      if (terreny === 'nens' && p.cat !== 'infantils') return false;
      if (terreny !== 'nens' && p.cat === 'infantils') return false;
      if (pressupost && p.preu > pressupost) return false;
      if (motor !== null && Boolean(p.motor) !== motor) return false;
      return true;
    }).sort((a, z) => z.preu - a.preu);
  }
  const filaProducte = (p, extra = '') => `<a class="trobat" href="#/producte/${p.id}" ${extra}>${foto(p, 0, { sizes: '120px', alt: '', max: 480 })}<span><strong>${esc(p.nom)}</strong><small>${esc(resum(p))}</small></span><b>${eur(p.preu)}</b></a>`;

  function vCercadorBici() {
    const grup = (clau, opcions) => opcions.map(([v, t]) =>
      `<button type="button" class="xip" data-a="cercador" data-k="${clau}" data-v="${v}" aria-pressed="${String(cercador[clau]) === String(v)}">${t}</button>`).join('');
    const r = resultatsCercador();
    return `<div class="trobador">
      <div>
        <h2>Troba la teva bici</h2>
        <p class="suau">Tres preguntes per saber per on començar.</p>
        <fieldset><legend>On rodaràs?</legend>${grup('terreny', [['carretera', 'Carretera'], ['gravel', 'Pistes'], ['muntanya', 'Muntanya'], ['ciutat', 'Ciutat'], ['nens', 'És per a un nen o nena']])}</fieldset>
        <fieldset><legend>Fins a quin pressupost?</legend>${grup('pressupost', [[1000, '1.000 €'], [3000, '3.000 €'], [5000, '5.000 €'], [8000, '8.000 €'], [20000, 'Sense límit']])}</fieldset>
        <fieldset><legend>Amb motor?</legend>${grup('motor', [[true, 'Sí'], [false, 'No']])}</fieldset>
      </div>
      <div class="trobats" aria-live="polite">
        ${r === null ? '<p class="buit">Les teves opcions apareixeran aquí.</p>'
    : r.length === 0 ? `<p class="buit">Amb aquesta combinació no en tenim cap al catàleg web. Prova un altre pressupost o truca’ns al <a href="tel:${BOTIGA.telefonEnllaç}">${BOTIGA.telefon}</a>.</p>`
      : `<p class="suau">${r.length === 1 ? 'Una bici encaixa' : `${r.length} bicis encaixen`}</p>${r.slice(0, 4).map((p) => filaProducte(p)).join('')}`}
      </div>
    </div>`;
  }

  const fotoBotiga = ([nom, alt], extra = '') => `<img src="img/botigues/${nom}.jpg" alt="${esc(alt)}" loading="lazy" ${extra}>`;
  function vVisita() {
    return `<section class="visita" id="visita">
      <div class="ample">
        <header class="visita-cap"><h2 class="gegant">Les nostres botigues</h2><p>Vine a veure les bicis, emprova’t l’equipament i parla amb el taller. Som a Sant Fruitós, a Vic i a Tona.</p></header>
        <div class="botigues">${BOTIGUES.map((b) => `<article class="botiga" id="botiga-${b.id}">
          <div class="botiga-foto">${fotoBotiga(b.fotos[0], 'class="principal"')}</div>
          <div class="botiga-minis">${b.fotos.map((f, i) => `<button type="button" data-a="foto-botiga" data-b="${b.id}" data-i="${i}" aria-pressed="${i === 0}" aria-label="Foto ${i + 1}: ${esc(f[1])}">${fotoBotiga(f)}</button>`).join('')}</div>
          <h3>${b.nom}</h3>
          <p class="botiga-que">${b.que}</p>
          <p class="adreça">${b.adreca.join('<br>')}</p>
          <p>${pillEstat(b)}</p>
          <ul class="horari">${horariCurt(b)}</ul>
          <ul class="telefons">${b.telefons.map(([n, t]) => `<li><span>${n}</span><a href="tel:${tel(t)}">${t}</a></li>`).join('')}</ul>
          <div class="accions">
            <a class="boto blanc petit" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.id === 'tona' ? 'Tonabikes' : 'The Cyclery'}, ${b.adreca.join(', ')}`)}" target="_blank" rel="noopener">Com arribar-hi</a>
            <a class="boto fantasma petit" href="${b.xarxa[1]}" target="_blank" rel="noopener">${b.id === 'tona' ? 'Web' : 'Instagram'}</a>
          </div>
        </article>`).join('')}</div>
        <p class="nota">Horaris segons l’Instagram i la web de cada botiga. Confirmeu-los abans de venir en dies especials.</p>
      </div>
    </section>`;
  }

  /* ---------- catàleg ---------- */
  const capçalera = (k, titol, text, cls = '') => `<section class="portada ${cls}">${VIDEOS[k] ? video(k) : img(k, { eager: true, alt: '' })}<div class="ample"><h1 class="gegant">${titol}</h1><p>${text}</p></div>${VIDEOS[k] ? botoPausa() : ''}</section>`;

  function filtrar(q) {
    const cat = q.get('cat') || 'bicis';
    let l = [...BICIS];
    if (cat === 'electriques') l = l.filter((p) => p.motor);
    else if (cat !== 'bicis') l = l.filter((p) => p.cat === cat);
    if (q.get('q')) l = l.filter((p) => pla(p.nom).includes(pla(q.get('q'))));
    if (q.get('max')) l = l.filter((p) => p.preu <= +q.get('max'));
    if (q.get('motor')) l = l.filter((p) => Boolean(p.motor) === (q.get('motor') === '1'));
    if (q.get('quadre')) l = l.filter((p) => p.spec.quadre.startsWith(q.get('quadre')));
    if (q.get('talla')) l = l.filter((p) => p.talles.includes(q.get('talla')));
    const ordre = q.get('ordre');
    if (ordre === 'barat') l.sort((a, z) => a.preu - z.preu);
    else if (ordre === 'car') l.sort((a, z) => z.preu - a.preu);
    else if (ordre === 'nom') l.sort((a, z) => a.nom.localeCompare(z.nom, 'ca'));
    else { const pes = (p) => (fotosDe(p)[0].tipus === 'ambient' ? 1 : 0); l.sort((a, z) => pes(a) - pes(z)); }
    return l;
  }
  const url = (q, canvis) => {
    const n = new URLSearchParams(q);
    Object.entries(canvis).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    const s = n.toString();
    return `#/botiga${s ? `?${s}` : ''}`;
  };
  const catNav = (cat) => `<nav class="cat-nav" aria-label="Categories"><div class="ample">
    ${[['bicis', 'Totes'], ...CATEGORIES.map((c) => [c.id, c.nom]), ['equipament', 'Equipament']].map(([id, n]) =>
    `<a href="#/botiga${id === 'bicis' ? '' : `?cat=${id}`}" ${id === cat ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav>`;

  function vBotiga(q) {
    const cat = q.get('cat') || 'bicis';
    if (cat === 'equipament') return vEquipament(q);
    const info = CATEGORIES.find((c) => c.id === cat);
    const familia = q.get('q');
    const turbo = !familia && cat === 'electriques';
    const titol = familia || (turbo ? 'Turbo' : info ? info.nom : 'Bicicletes');
    const text = familia ? `Els models ${esc(familia)} del catàleg.` : turbo ? 'Les e-bikes d’Specialized: muntanya, carretera, gravel i ciutat.' : info ? info.text : 'Tota la col·lecció, de la primera bici a la de competició.';
    const l = filtrar(q);
    const tri = (clau, etiqueta, opcions) => `<label><span>${etiqueta}</span><select data-a="filtre" data-k="${clau}">${opcions.map(([v, t]) => `<option value="${v}" ${(q.get(clau) || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const talles = ['49', '52', '54', '56', '58', '61', 'XS', 'S', 'M', 'L', 'XL', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
    const actius = ['max', 'motor', 'quadre', 'talla', 'q'].filter((k) => q.get(k)).length;
    const fotoCap = familia ? (GAMMA.find(([n]) => n === familia)?.[2] || FOTO_CAT.bicis) : FOTO_CAT[cat] || FOTO_CAT.bicis;
    return `${capçalera(turbo ? 'turbo' : fotoCap, esc(titol), text, turbo ? 'alta' : '')}
      ${catNav(familia ? '' : cat)}
      ${turbo ? `<div class="ample turbo-cos">${famíliesE()}</div>` : ''}
      <div class="ample cataleg">
        <div class="filtres">
          ${tri('max', 'Preu', [['', 'Qualsevol'], ...[1000, 3000, 5000, 8000].map((v) => [String(v), `Fins a ${eur(v)}`])])}
          ${cat === 'electriques' ? '' : tri('motor', 'Assistència', [['', 'Totes'], ['1', 'Elèctrica'], ['0', 'Sense motor']])}
          ${tri('quadre', 'Quadre', [['', 'Tots'], ['Carboni', 'Carboni'], ['Alumini', 'Alumini']])}
          ${tri('talla', 'Talla', [['', 'Totes'], ...talles.map((t) => [t, t])])}
          ${tri('ordre', 'Ordena', [['', 'Recomanats'], ['barat', 'Preu: de menys a més'], ['car', 'Preu: de més a menys'], ['nom', 'Nom']])}
          <p aria-live="polite">${l.length} ${l.length === 1 ? 'model' : 'models'}${actius ? ` · <a href="#/botiga${info ? `?cat=${cat}` : ''}">Treu els filtres</a>` : ''}</p>
        </div>
        ${l.length ? graella(l) : `<div class="buit-gran"><h2>Cap resultat</h2><p>Treu algun filtre o pregunta’ns: podem demanar models que no surten aquí.</p><a class="boto" href="#/botiga${info ? `?cat=${cat}` : ''}">Treu els filtres</a></div>`}
      </div>`;
  }

  function vEquipament(q) {
    const triat = q.get('grup');
    const grups = Object.keys(GRUPS).filter((g) => (!triat || g === triat) && EQUIP.some((p) => p.grup === g));
    return `${capçalera(FOTO_CAT.equipament, triat && GRUPS[triat] ? triat : 'Equipament', 'Cascos, sabatilles, sellons i tot el que et falta per sortir.')}
      ${catNav('equipament')}
      <div class="ample cataleg">
        ${triat ? '<p class="tornar"><a href="#/botiga?cat=equipament">Veure tot l’equipament</a></p>' : ''}
        ${grups.map((g) => `<section class="grup">
          <div class="grup-foto">${img(GRUPS[g][0], { sizes: '(max-width: 860px) 100vw, 45vw', max: 1800 })}</div>
          <div><h2>${g}</h2><p class="grup-text">${GRUPS[g][1]}</p>
            <ul>${EQUIP.filter((p) => p.grup === g).map((p) => `<li>
              <a href="#/producte/${p.id}"><strong>${esc(p.nom)}</strong><span>${esc(p.text)}</span></a>
              <b>${eur(p.preu)}</b><a class="boto vora petit" href="#/producte/${p.id}">Tria</a></li>`).join('')}</ul>
          </div></section>`).join('') || '<div class="buit-gran"><h2>Cap resultat</h2></div>'}
      </div>`;
  }

  /* ---------- fitxa ---------- */
  let fitxa = { talla: null };
  function tallaPerAlçada(p, cm) {
    const t = p.talles;
    if (t[0] === '49') return t[[160, 168, 174, 180, 187].filter((x) => cm >= x).length];
    if (t[0] === 'XS') return t[[158, 168, 178, 186].filter((x) => cm >= x).length];
    if (t[0] === 'S1') return t[[158, 165, 173, 180, 188].filter((x) => cm >= x).length];
    return null;
  }
  const ETIQUETES = { quadre: 'Quadre', transmissio: 'Transmissió', rodes: 'Rodes', us: 'Per a', motor: 'Motor', suspensio: 'Suspensió', tipus: 'Tipus' };

  function vProducte(id) {
    const p = perId(id);
    if (!p) return vNoTrobat();
    const bici = p.classe === 'bici';
    const ci = tria[p.id] || 0;
    if (p.talles.length === 1) fitxa.talla = p.talles[0];
    const ambCalc = bici && ['49', 'XS', 'S1'].includes(p.talles[0]);
    const semblants = (bici ? BICIS : EQUIP).filter((x) => x.id !== p.id && (bici ? x.cat === p.cat : true))
      .sort((a, z) => Math.abs(a.preu - p.preu) - Math.abs(z.preu - p.preu)).slice(0, 6);
    const cat = CATEGORIES.find((c) => c.id === p.cat);
    const fotos = fotosDe(p);
    return `<div class="producte">
        <div class="galeria">
          ${fotos.map((_, i) => `<figure>${foto(p, i, { sizes: '(max-width: 960px) 100vw, 62vw', eager: i === 0, max: 2400 })}${etiquetaFoto(p, i)}</figure>`).join('')}
        </div>
        <div class="p-info"><div class="p-enganxat">
          <nav class="molles" aria-label="Ets a"><a href="#/botiga${bici ? '' : '?cat=equipament'}">${bici ? 'Bicicletes' : 'Equipament'}</a>${cat ? `<span>/</span><a href="#/botiga?cat=${cat.id}">${cat.nom}</a>` : ''}</nav>
          <h1>${esc(p.nom)}</h1>
          <p class="p-preu"><strong>${eur(p.preu)}</strong> <span>IVA inclòs · preu orientatiu</span></p>
          <p class="p-text">${esc(p.text)}</p>

          <div class="camp"><p class="et">Color <b id="nomColor">${p.colors[ci].nom}</b></p>
            <div class="mostres" role="group" aria-label="Color">${p.colors.map((c, i) => `<button type="button" class="mostra" data-a="color" data-id="${p.id}" data-i="${i}" aria-pressed="${i === ci}" aria-label="${c.nom}" title="${c.nom}" style="--c1:${c.c[0]};--c2:${c.c[1] || c.c[0]}"></button>`).join('')}</div></div>

          <div class="camp"><p class="et">Talla</p>
            <div class="talles" role="group" aria-label="Talla">${p.talles.map((t) => `<button type="button" data-a="talla-fitxa" data-v="${t}" aria-pressed="${fitxa.talla === t}">${t}</button>`).join('')}</div>
            <p class="error" id="errorTalla" role="alert"></p>
            ${ambCalc ? `<details class="calc"><summary>Quina talla em va?</summary>
              <label>La teva alçada (cm) <input type="number" min="130" max="210" inputmode="numeric" data-a="alçada" data-id="${p.id}" placeholder="175"></label>
              <p id="resTalla" aria-live="polite">Escriu l’alçada i et proposem una talla orientativa.</p></details>` : ''}
          </div>

          <button type="button" class="boto ple gran" data-a="afegir" data-id="${p.id}">Afegeix a la cistella</button>
          <div class="p-segon">
            ${bici ? `<button type="button" class="boto vora ple" data-a="prova" data-id="${p.id}">Vull veure-la a la botiga</button>` : ''}
            <button type="button" class="boto vora quadrat fav" data-a="fav" data-id="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Desa a preferits">${ico('cor')}</button>
          </div>
          ${bici ? `<label class="t-comp"><input type="checkbox" data-a="comparar" data-id="${p.id}" ${comparar.includes(p.id) ? 'checked' : ''}> Afegeix al comparador</label>` : ''}

          <ul class="avantatges">
            <li>${ico('check')} Recollida a Sant Fruitós o Vic, sense cost</li>
            <li>${ico('check')} ${bici ? 'T’assessorem amb la talla i la posició' : 'T’ajudem a triar talla i model'}</li>
            <li>${ico('check')} Taller propi per al manteniment</li>
          </ul>
          ${fotos[0].tipus === 'oficial' ? '' : '<p class="nota">Les fotografies són il·lustratives: model, muntatge i color poden variar.</p>'}
        </div></div>
      </div>

      ${bici ? `<section class="bloc ample fitxa-tecnica"><h2>Característiques</h2>
        <dl>${Object.entries(p.spec).map(([k, v]) => `<div><dt>${ETIQUETES[k] || k}</dt><dd>${esc(v)}</dd></div>`).join('')}<div><dt>Talles</dt><dd>${p.talles.join(', ')}</dd></div></dl>
        <p class="nota">El muntatge complet i la disponibilitat es confirmen a la botiga.</p></section>
      <section class="franja fit">${img('sworksCorredor', { alt: '' })}<div class="ample"><div class="franja-text"><h2 class="gegant">Fes-la teva</h2><p>Amb l’estudi Body Geometry Fit ajustem la ${esc(p.nom)} a les teves mides.</p><a class="boto blanc" href="#/fit">Reserva l’estudi</a></div></div></section>` : ''}

      ${carril('També et pot interessar', semblants)}`;
  }

  function vComparar() {
    const l = comparar.map(perId);
    if (!l.length) return vBuit('Comparador', 'Marca “Compara” en fins a tres bicicletes per veure-les de costat.', 'Veure bicicletes');
    const files = [['Preu', (p) => `<strong>${eur(p.preu)}</strong>`], ['Disciplina', (p) => CATEGORIES.find((c) => c.id === p.cat).nom],
      ...['quadre', 'transmissio', 'rodes', 'us', 'motor', 'suspensio'].map((k) => [ETIQUETES[k], (p) => esc(p.spec[k] || '—')]), ['Talles', (p) => p.talles.join(', ')]];
    return `<div class="ample pagina"><h1>Comparador</h1>
      <div class="taula-comp" tabindex="0"><table><thead><tr><td></td>${l.map((p) => `<th scope="col">${foto(p, 0, { sizes: '30vw' })}<a href="#/producte/${p.id}">${esc(p.nom)}</a><button type="button" class="enllaç" data-a="treure-comp" data-id="${p.id}">Treu</button></th>`).join('')}</tr></thead>
      <tbody>${files.map(([n, fn]) => `<tr><th scope="row">${n}</th>${l.map((p) => `<td>${fn(p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${l.length < 3 ? '<p><a class="boto vora" href="#/botiga">Afegeix-ne una altra</a></p>' : ''}
    </div>`;
  }

  const vBuit = (titol, text, boto) => `<div class="ample pagina buit-gran"><h1>${titol}</h1><p>${text}</p><a class="boto" href="#/botiga">${boto}</a></div>`;
  const vFavorits = () => (favs.length
    ? `<div class="ample pagina"><h1>Preferits</h1>${graella(favs.map(perId))}</div>`
    : vBuit('Preferits', 'Toca el cor d’un producte per desar-lo aquí.', 'Explora la botiga'));
  const vNoTrobat = () => vBuit('Aquesta pàgina no existeix', 'Potser l’enllaç és antic.', 'Ves a la botiga');

  /* ---------- cites ---------- */
  const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // el primer dia, a partir de demà, en què la botiga obre
  const proper = (botiga) => { const d = new Date(); do d.setDate(d.getDate() + 1); while (!botiga.horari[d.getDay()].length); return isoLocal(d); };
  function hores(iso, botiga) {
    const [a, m, d] = iso.split('-').map(Number);
    const dia = new Date(a, m - 1, d).getDay();
    const r = [];
    botiga.horari[dia].forEach(([i, z]) => { for (let t = i; t <= z - 30; t += 30) r.push(hhmm(t)); });
    return r;
  }
  const opcionsHora = (iso, botiga) => { const h = hores(iso, botiga); return h.length ? h.map((x) => `<option>${x}</option>`).join('') : '<option value="">Tancat aquest dia</option>'; };
  const triaBotiga = (llista) => `<label>Botiga<select name="botiga" data-a="botiga-cita">${llista.map((b) => `<option value="${b.id}">${b.nom}</option>`).join('')}</select></label>`;

  function formCita(serveiId, nomes) {
    // el Fit es fa a les botigues Specialized; el taller, a totes tres
    const llista = nomes ? BOTIGUES.filter((b) => b.recollida) : BOTIGUES;
    const d = proper(llista[0]);
    return `<form class="form cita" data-form="cita" novalidate>
      ${triaBotiga(llista)}
      ${nomes ? `<input type="hidden" name="servei" value="${serveiId}">` : `<label>Servei<select name="servei">${SERVEIS.map((s) => `<option value="${s.id}" ${s.id === serveiId ? 'selected' : ''}>${s.nom} · des de ${eur(s.preu)}</option>`).join('')}</select></label>`}
      <div class="dos"><label>Dia<input type="date" name="dia" min="${isoLocal(new Date())}" value="${d}" required data-a="dia"></label>
      <label>Hora<select name="hora" required>${opcionsHora(d, llista[0])}</select></label></div>
      <div class="dos"><label>Nom<input name="nom" autocomplete="name" required></label>
      <label>Telèfon<input name="telefon" type="tel" autocomplete="tel" required pattern="[0-9 +]{9,}"></label></div>
      <label>La teva bici<input name="bici" placeholder="Model i any, si el saps"></label>
      <label>Comentaris<textarea name="notes" rows="3" placeholder="Què li passa o què necessites"></textarea></label>
      <p class="error" role="alert"></p>
      <button class="boto gran ple" type="submit">Demana la cita</button>
      <p class="nota">Maqueta: la sol·licitud encara no s’envia a la botiga.</p>
    </form>`;
  }

  function vTaller() {
    return `${capçalera('taller', 'El taller', 'Mecànica de carretera, muntanya i elèctriques. Tria el servei, el dia i l’hora.', 'alta')}
    <div class="ample bloc reserva">
      <div>
        <h2>Serveis</h2>
        <ul class="serveis">${SERVEIS.filter((s) => !s.fit).map((s) => `<li><button type="button" data-a="servei" data-v="${s.id}" aria-pressed="${s.id === 'completa'}">
          <span><strong>${s.nom}</strong><small>${s.text}</small></span><span class="s-preu"><b>des de ${eur(s.preu)}</b><small>${s.durada}</small></span></button></li>`).join('')}</ul>
        <p class="nota">Preus i terminis d’exemple, pendents de confirmar. Recanvis a part.</p>
        <div class="duo-fotos">${img('mans', { sizes: '30vw' })}${img('basculant', { sizes: '30vw' })}</div>
      </div>
      <div class="enganxat"><h2>Demana hora</h2><div id="caixaCita">${formCita('completa')}</div></div>
    </div>`;
  }

  function vFit() {
    const s = SERVEIS.find((x) => x.fit);
    const passos = [['Conversa', 'Com rodes, quantes hores fas, on et molesta i què vols aconseguir.'],
      ['Mobilitat', 'Revisem flexibilitat, peus, genolls, malucs i esquena fora de la bici.'],
      ['Sobre la bici', 'Ajustem selló, cales, alçada, retrocés i manillar mentre pedales.'],
      ['Mesures', 'T’emportes les cotes finals per replicar-les i per triar la propera bici.']];
    return `${capçalera('sworksCorredor', 'Body Geometry Fit', 'L’estudi biomecànic que adapta la posició al teu cos, tant si comences com si competeixes.', 'alta')}
    <div class="ample bloc reserva">
      <div>
        <h2>Com va la sessió</h2>
        <ol class="passos">${passos.map(([t, x]) => `<li><strong>${t}</strong><p>${x}</p></li>`).join('')}</ol>
        <p class="p-preu"><strong>${eur(s.preu)}</strong> <span>${s.durada} · preu d’exemple</span></p>
        <p>Porta la bici, les sabatilles i la roba amb què surts.</p>
      </div>
      <div class="enganxat"><h2>Reserva l’estudi</h2><div id="caixaCita">${formCita('fit', true)}</div></div>
    </div>`;
  }

  /* ---------- comanda ---------- */
  const total = () => Math.round(cistella.reduce((s, i) => s + perId(i.id).preu * i.q, 0) * 100) / 100;
  const mini = (p) => foto(p, 0, { sizes: '96px', alt: '', max: 480 });
  const liniaResum = (i) => { const p = perId(i.id); return `<li><div class="mini">${mini(p)}</div><span><strong>${esc(p.nom)}</strong><small>${p.colors[i.c].nom} · ${i.t} · ${i.q} u.</small></span><b>${eur(Math.round(p.preu * i.q * 100) / 100)}</b></li>`; };

  function vFinalitzar() {
    if (!cistella.length) return vBuit('La cistella és buida', 'Afegeix algun producte abans de finalitzar la comanda.', 'Ves a la botiga');
    return `<div class="ample pagina compra">
      <form class="form" data-form="comanda" novalidate>
        <h1>Finalitza la comanda</h1>
        <fieldset><legend>Les teves dades</legend>
          <label>Nom i cognoms<input name="nom" autocomplete="name" required></label>
          <div class="dos"><label>Correu<input name="correu" type="email" autocomplete="email" required></label>
          <label>Telèfon<input name="telefon" type="tel" autocomplete="tel" required pattern="[0-9 +]{9,}"></label></div>
        </fieldset>
        <fieldset><legend>Lliurament</legend>
          <label class="tria"><input type="radio" name="lliurament" value="botiga" checked data-a="lliurament"><span><strong>Recollida a la botiga</strong><small>Sant Fruitós o Vic · sense cost</small></span></label>
          <div id="botigaRec"><label>A quina botiga?<select name="recollida">${BOTIGUES.filter((b) => b.recollida).map((b) => `<option value="${b.id}">${b.nom} · ${b.adreca[0]}</option>`).join('')}</select></label></div>
          <label class="tria"><input type="radio" name="lliurament" value="casa" data-a="lliurament"><span><strong>Enviament a casa</strong><small>El cost es confirma segons la destinació</small></span></label>
          <div id="adreçaEnv" hidden><label>Adreça<input name="adreca" autocomplete="street-address"></label>
          <div class="dos"><label>Codi postal<input name="cp" autocomplete="postal-code" inputmode="numeric"></label><label>Població<input name="poblacio" autocomplete="address-level2"></label></div></div>
        </fieldset>
        <fieldset><legend>Pagament</legend>
          ${[['Targeta', 'A la passarel·la segura del banc'], ['Bizum', 'Rebràs la petició al mòbil'], ['Transferència', 'Preparem la comanda quan arribi'], ['Pagament a la botiga', 'En recollir-la']].map(([n, d], i) =>
    `<label class="tria"><input type="radio" name="pagament" value="${n}" ${i === 0 ? 'checked' : ''}><span><strong>${n}</strong><small>${d}</small></span></label>`).join('')}
        </fieldset>
        <p class="error" role="alert"></p>
        <button class="boto gran ple" type="submit">Confirma la comanda</button>
        <p class="nota">Maqueta: no es demana cap dada de pagament ni es cobra res.</p>
      </form>
      <aside class="resum"><h2>Resum</h2><ul class="linies">${cistella.map(liniaResum).join('')}</ul><p class="total"><span>Total</span><strong>${eur(total())}</strong></p><p class="nota">IVA inclòs · preus orientatius</p></aside>
    </div>`;
  }

  function vComanda() {
    const c = ultimaComanda;
    if (!c) return vBuit('Cap comanda recent', 'Quan en confirmis una, la veuràs aquí.', 'Ves a la botiga');
    return `<div class="ample pagina confirmat">
      <span class="rodona">${ico('check')}</span>
      <h1>Gràcies, ${esc(c.nom)}</h1>
      <p>Comanda <b>${c.num}</b> · ${c.lliurament === 'botiga' ? `recollida a ${botigaPer(c.recollida).nom}` : 'enviament a casa'} · ${esc(c.pagament)}</p>
      <ul class="linies">${c.linies.map(liniaResum).join('')}</ul>
      <p class="total"><span>Total</span><strong>${eur(c.total)}</strong></p>
      <p class="avis">Això és una maqueta: la comanda no s’ha enviat ni s’ha cobrat res.</p>
      <a class="boto" href="#/">Torna a l’inici</a>
    </div>`;
  }

  /* ---------- cistella, cercador i diàlegs ---------- */
  function pintaComptadors() {
    const n = cistella.reduce((s, i) => s + i.q, 0);
    $('#nCistella').textContent = n; $('#nCistella').hidden = !n;
    $('#nFavs').textContent = favs.length; $('#nFavs').hidden = !favs.length;
  }
  function pintaCistella() {
    $('#cistellaCos').innerHTML = cistella.length
      ? `<ul class="linies">${cistella.map((i, k) => { const p = perId(i.id); return `<li><a class="mini" href="#/producte/${p.id}" data-a="tancar" aria-label="${esc(p.nom)}">${mini(p)}</a>
          <span><strong>${esc(p.nom)}</strong><small>${p.colors[i.c].nom} · ${i.t}</small>
          <span class="quant"><button type="button" data-a="menys" data-k="${k}" aria-label="Una unitat menys">−</button><output>${i.q}</output><button type="button" data-a="mes" data-k="${k}" aria-label="Una unitat més">+</button><button type="button" class="enllaç" data-a="treure" data-k="${k}">Treu</button></span></span>
          <b>${eur(Math.round(p.preu * i.q * 100) / 100)}</b></li>`; }).join('')}</ul>`
      : '<div class="buit-gran"><p>Encara no hi ha res.</p><a class="boto" href="#/botiga" data-a="tancar">Ves a la botiga</a></div>';
    $('#cistellaPeu').innerHTML = cistella.length
      ? `<p class="total"><span>Total</span><strong>${eur(total())}</strong></p><a class="boto gran ple" href="#/finalitzar" data-a="tancar">Finalitza la comanda</a><p class="nota">Recollida a la botiga sense cost.</p>` : '';
    pintaComptadors();
  }
  function canviCistella() { desar('tc_cistella', cistella); pintaCistella(); }

  function pintaBarraComp() {
    const b = $('#barraComp');
    const amaga = !comparar.length || location.hash.startsWith('#/comparar') || location.hash.startsWith('#/finalitzar');
    b.hidden = amaga;
    document.body.classList.toggle('amb-barra', !amaga);
    if (amaga) return;
    b.innerHTML = `<div class="ample"><p><b>${comparar.length}/3</b> <span>${comparar.map((id) => esc(perId(id).nom)).join(' · ')}</span></p>
      <button type="button" class="enllaç" data-a="buidar-comp">Buida</button><a class="boto blanc petit" href="#/comparar">Compara</a></div>`;
  }

  let avisT;
  function avisa(text) {
    const a = $('#avisFlotant');
    a.textContent = text; a.classList.add('visible');
    clearTimeout(avisT); avisT = setTimeout(() => a.classList.remove('visible'), 2600);
  }

  function resultatsCerca(t) {
    const q = pla(t).trim();
    const cont = $('#cercaRes');
    if (!q) { cont.innerHTML = '<p class="nota">Prova “gravel”, “casc” o “Tarmac”.</p>'; return; }
    const parts = q.split(/\s+/);
    const l = PRODUCTES.filter((p) => { const s = pla(`${p.nom} ${p.cat} ${p.grup || ''} ${Object.values(p.spec).join(' ')} ${p.motor ? 'electrica ebike' : ''}`); return parts.every((x) => s.includes(x)); }).slice(0, 8);
    cont.innerHTML = l.length ? l.map((p) => filaProducte(p, 'data-a="tancar"')).join('') : `<p>No hem trobat res per “${esc(t)}”.</p>`;
  }

  const tancaTot = () => $$('dialog[open]').forEach((d) => d.close());
  const caixaCap = () => document.body.classList.toggle('baixat', window.scrollY > 40);

  /* ---------- rutes ---------- */
  let rutaAnterior = null;
  function pinta() {
    const [camí, consulta = ''] = location.hash.replace(/^#/, '').split('?');
    const parts = camí.split('/').filter(Boolean);
    const q = new URLSearchParams(consulta);
    const nova = parts.join('/');
    const mateixa = nova === rutaAnterior;
    if (!mateixa) fitxa = { talla: null };
    const vistes = { botiga: () => vBotiga(q), producte: () => vProducte(parts[1]), comparar: vComparar, favorits: vFavorits, taller: vTaller, fit: vFit, contacte: () => `<h1 class="nomes-lector">Contacte</h1>${vVisita()}`, finalitzar: vFinalitzar, comanda: vComanda };
    const vista = parts.length ? vistes[parts[0]] || vNoTrobat : vInici;
    tancaTot();
    app.innerHTML = vista();
    // capçalera transparent només sobre una fotografia a sang
    document.body.classList.toggle('sobre-foto', Boolean($('.heroi, .portada', app)));
    $$('.nav [data-r]').forEach((a) => {
      const r = a.dataset.r;
      const cat = q.get('cat');
      const actiu = (r === 'bicis' && parts[0] === 'botiga' && !['equipament', 'electriques'].includes(cat)) || (r === cat && parts[0] === 'botiga') || r === parts[0];
      if (actiu) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const noms = { botiga: q.get('cat') === 'equipament' ? 'Equipament' : 'Bicicletes', producte: perId(parts[1])?.nom, comparar: 'Comparador', favorits: 'Preferits', taller: 'Taller', fit: 'Body Geometry Fit', contacte: 'Botigues', finalitzar: 'Comanda', comanda: 'Comanda confirmada' };
    document.title = parts.length ? `${noms[parts[0]] || 'Pàgina no trobada'} · The Cyclery` : 'The Cyclery · Botiga especialitzada Specialized al Bages';
    if (!mateixa) { window.scrollTo({ top: 0, behavior: 'instant' }); if (rutaAnterior !== null) app.focus({ preventScroll: true }); }
    rutaAnterior = nova;
    document.activeElement?.closest('.capçalera') && document.activeElement.blur();
    caixaCap();
    vigilant.disconnect();
    visibles.clear();
    $$('video.vid', app).forEach((v) => vigilant.observe(v));
    programa();
    pintaBarraComp();
    pintaComptadors();
  }

  /* ---------- esdeveniments ---------- */
  const ACCIONS = {
    diapo(el) { vaDiapo(+el.dataset.i); programa(); },
    pausa() {
      aturat = !aturat;
      $$('[data-a="pausa"]').forEach((b) => { b.innerHTML = ico(aturat ? 'play' : 'pausa'); b.setAttribute('aria-label', `${aturat ? 'Reprèn' : 'Atura'} el moviment`); });
      programa(); actualitzaVideos();
    },
    carril(el) { const p = $('.carril-pista', el.closest('.carril')); p.scrollBy({ left: +el.dataset.d * p.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' }); },
    color(el) {
      const p = perId(el.dataset.id); const i = +el.dataset.i; tria[p.id] = i;
      $('#nomColor').textContent = p.colors[i].nom;
      $$('.p-info .mostra').forEach((m, k) => m.setAttribute('aria-pressed', k === i));
    },
    'talla-fitxa'(el) { fitxa.talla = el.dataset.v; $$('.talles button').forEach((b) => b.setAttribute('aria-pressed', b === el)); $('#errorTalla').textContent = ''; },
    afegir(el) {
      const p = perId(el.dataset.id);
      if (!fitxa.talla) { $('#errorTalla').textContent = 'Tria una talla per continuar.'; $('.talles button').focus(); return; }
      const c = tria[p.id] || 0;
      const ja = cistella.find((i) => i.id === p.id && i.c === c && i.t === fitxa.talla);
      if (ja) ja.q = Math.min(ja.q + 1, 9); else cistella.push({ id: p.id, c, t: fitxa.talla, q: 1 });
      canviCistella(); $('#dCistella').showModal();
    },
    fav(el) {
      const id = el.dataset.id;
      const hi = favs.includes(id);
      favs = hi ? favs.filter((x) => x !== id) : [...favs, id];
      desar('tc_favs', favs);
      $$(`[data-a="fav"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', !hi));
      pintaComptadors(); avisa(hi ? 'Tret de preferits' : 'Desat a preferits');
      if (location.hash === '#/favorits') pinta();
    },
    'treure-comp'(el) { comparar = comparar.filter((x) => x !== el.dataset.id); desar('tc_comparar', comparar); pinta(); },
    'buidar-comp'() { comparar = []; desar('tc_comparar', comparar); $$('[data-a="comparar"]').forEach((c) => { c.checked = false; }); pintaBarraComp(); },
    cercador(el) {
      const { k, v } = el.dataset;
      const val = k === 'pressupost' ? +v : k === 'motor' ? v === 'true' : v;
      cercador[k] = cercador[k] === val ? null : val;
      $('#cercadorBici').innerHTML = vCercadorBici();
      $(`[data-a="cercador"][data-k="${k}"][data-v="${v}"]`).focus({ preventScroll: true });
    },
    servei(el) {
      $$('.serveis button').forEach((b) => b.setAttribute('aria-pressed', b === el));
      if (!$('.cita select[name="servei"]')) $('#caixaCita').innerHTML = formCita(el.dataset.v);
      else $('.cita select[name="servei"]').value = el.dataset.v;
      if (window.innerWidth < 900) $('#caixaCita').scrollIntoView({ block: 'start' });
    },
    prova(el) {
      const p = perId(el.dataset.id);
      $('#provaCos').innerHTML = `<p class="nota">${esc(p.nom)} · ${p.colors[tria[p.id] || 0].nom}${fitxa.talla ? ` · talla ${fitxa.talla}` : ''}</p>
        <form class="form" data-form="prova" novalidate>
          ${triaBotiga(BOTIGUES.filter((b) => b.recollida))}
          <div class="dos"><label>Nom<input name="nom" autocomplete="name" required></label><label>Telèfon<input name="telefon" type="tel" autocomplete="tel" required pattern="[0-9 +]{9,}"></label></div>
          <div class="dos"><label>Dia<input type="date" name="dia" min="${isoLocal(new Date())}" value="${proper(BOTIGUES[0])}" required data-a="dia"></label><label>Hora<select name="hora" required>${opcionsHora(proper(BOTIGUES[0]), BOTIGUES[0])}</select></label></div>
          <p class="error" role="alert"></p><button class="boto gran ple" type="submit">Demana la visita</button>
          <p class="nota">Maqueta: la sol·licitud encara no s’envia a la botiga.</p></form>`;
      $('#dProva').showModal();
    },
    'foto-botiga'(el) {
      const b = botigaPer(el.dataset.b), i = +el.dataset.i;
      const caixa = el.closest('.botiga');
      $('.botiga-foto', caixa).innerHTML = fotoBotiga(b.fotos[i], 'class="principal"');
      $$('.botiga-minis button', caixa).forEach((x, k) => x.setAttribute('aria-pressed', k === i));
    },
    'obrir-cistella'() { pintaCistella(); $('#dCistella').showModal(); },
    'obrir-cerca'() { $('#cercaInput').value = ''; resultatsCerca(''); $('#dCerca').showModal(); $('#cercaInput').focus(); },
    'obrir-menu'() { $('#dMenu').showModal(); },
    tancar(el) { const d = el.closest('dialog'); if (d) d.close(); },
    mes(el) { const i = cistella[+el.dataset.k]; i.q = Math.min(i.q + 1, 9); canviCistella(); },
    menys(el) { const k = +el.dataset.k; if (--cistella[k].q < 1) cistella.splice(k, 1); canviCistella(); },
    treure(el) { cistella.splice(+el.dataset.k, 1); canviCistella(); if (location.hash === '#/finalitzar') pinta(); },
  };

  document.addEventListener('click', (ev) => {
    if (ev.target.tagName === 'DIALOG') { ev.target.close(); return; } // clic al fons
    const el = ev.target.closest('[data-a]');
    if (!el || ['INPUT', 'SELECT'].includes(el.tagName)) return;
    ACCIONS[el.dataset.a]?.(el);
  });

  document.addEventListener('change', (ev) => {
    const el = ev.target, a = el.dataset.a;
    if (a === 'comparar') {
      const id = el.dataset.id;
      if (el.checked) {
        if (comparar.length >= 3) { el.checked = false; avisa('Pots comparar com a màxim tres bicis'); return; }
        comparar.push(id);
      } else comparar = comparar.filter((x) => x !== id);
      desar('tc_comparar', comparar); pintaBarraComp();
    } else if (a === 'filtre') {
      const k = el.dataset.k;
      location.hash = url(new URLSearchParams(location.hash.split('?')[1] || ''), { [k]: el.value });
      requestAnimationFrame(() => setTimeout(() => $(`select[data-k="${k}"]`)?.focus({ preventScroll: true }), 0));
    } else if (a === 'dia' || a === 'botiga-cita') {
      const botiga = botigaPer(el.form.botiga.value);
      el.form.hora.innerHTML = opcionsHora(el.form.dia.value || proper(botiga), botiga);
    } else if (a === 'lliurament') {
      $('#botigaRec').hidden = el.value === 'casa';
      $('#adreçaEnv').hidden = el.value !== 'casa';
      $$('#adreçaEnv input').forEach((i) => { i.required = el.value === 'casa'; });
    }
  });

  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.id === 'cercaInput') resultatsCerca(el.value);
    if (el.dataset.a === 'alçada') {
      const p = perId(el.dataset.id), cm = +el.value, r = $('#resTalla');
      if (cm < 130 || cm > 210) { r.textContent = 'Escriu una alçada entre 130 i 210 cm.'; return; }
      const t = tallaPerAlçada(p, cm);
      r.innerHTML = `Talla orientativa: <b>${t}</b>. La confirmem a la botiga.`;
      fitxa.talla = t;
      $$('.talles button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === t));
      $('#errorTalla').textContent = '';
    }
  });

  // la foto de la gamma segueix el model assenyalat
  function mostraGamma(ev) {
    const a = ev.target.closest?.('.gamma a[data-foto]');
    if (!a || a.classList.contains('activa')) return;
    $$('.gamma a').forEach((x) => x.classList.toggle('activa', x === a));
    $('#gammaFoto').innerHTML = img(a.dataset.foto, { sizes: '45vw', eager: true });
  }
  document.addEventListener('mouseover', mostraGamma);
  document.addEventListener('focusin', mostraGamma);

  document.addEventListener('submit', (ev) => {
    const form = ev.target;
    if (!form.dataset.form) return;
    ev.preventDefault();
    const error = $('.error', form);
    const dolent = [...form.elements].find((i) => i.willValidate && (!i.checkValidity() || (i.required && !i.value.trim())));
    $$('[aria-invalid]', form).forEach((i) => i.removeAttribute('aria-invalid'));
    if (dolent) {
      dolent.setAttribute('aria-invalid', 'true'); dolent.focus();
      const nom = dolent.closest('label')?.firstChild?.textContent.trim().toLowerCase() || 'camp';
      error.textContent = dolent.name === 'hora' ? 'Aquest dia estem tancats. Tria’n un altre.' : `Revisa el camp “${nom}”.`;
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    if (form.dataset.form === 'comanda') {
      ultimaComanda = { num: `TC-${Date.now().toString().slice(-6)}`, nom: d.nom.trim().split(' ')[0], recollida: d.recollida, lliurament: d.lliurament, pagament: d.pagament, linies: cistella.map((i) => ({ ...i })), total: total() };
      cistella = []; canviCistella(); location.hash = '#/comanda';
      return;
    }
    const [any, mesos, dia] = d.dia.split('-');
    const servei = SERVEIS.find((s) => s.id === d.servei);
    const botiga = botigaPer(d.botiga);
    const numero = botiga.telefons[0][1];
    form.parentElement.innerHTML = `<div class="fet" role="status"><span class="rodona">${ico('check')}</span>
      <h3>Cita preparada</h3><p><b>${servei ? servei.nom : 'Visita a la botiga'}</b><br>${botiga.nom} · ${dia}/${mesos}/${any} a les ${esc(d.hora)}</p>
      <p class="avis">Maqueta: encara no s’envia. Per confirmar-la, truca al <a href="tel:${tel(numero)}">${numero}</a>.</p></div>`;
  });

  // si una foto no carrega, queda un fons net en lloc d'una icona trencada
  document.addEventListener('error', (ev) => { if (ev.target.tagName === 'IMG') ev.target.classList.add('trencada'); }, true);

  $('#menuBicis').innerHTML = CATEGORIES.map((c) => `<a href="#/botiga?cat=${c.id}">${img({ carretera: 'port', gravel: 'bikepacking', muntanya: 'dh', electriques: 'sender', urbanes: 'piramide', infantils: 'petit' }[c.id], { sizes: '200px', alt: '', max: 480 })}<span>${c.nom}</span></a>`).join('');
  // logo de la botiga (BOTIGA.logo): substitueix el nom escrit quan carrega
  (function posaLogo(src) {
    if (!src) return;
    const prova = new Image();
    prova.onload = () => {
      $$('.logo').forEach((l) => {
        l.classList.add('amb-imatge');
        l.innerHTML = `<img src="${src}" alt="The Cyclery Bikes &amp; Co.">`;
      });
    };
    prova.src = src;
  })(BOTIGA.logo);

  window.addEventListener('hashchange', pinta);
  window.addEventListener('scroll', caixaCap, { passive: true });
  pintaCistella();
  pinta();
})();
