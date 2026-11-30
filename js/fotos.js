/* =====================================================================
   FOTOGRAFIES
   Fotos reals d'Unsplash (llicència gratuïta, ús comercial permès),
   carregades des del seu servidor.

   Cada producte porta una marca:
     m: true  → la foto mostra una bici Specialized, però el model,
                l'any o el color poden no coincidir  ("Foto orientativa")
     m: false → foto d'ambient, no mostra el producte  ("Foto d'ambient")

   Fotos oficials: posa-les a img/productes/<id>.jpg (o <id>-2.jpg…)
   i executa  node the-cyclery/tools/enllaca-fotos.js
   ===================================================================== */
(function () {
  'use strict';

  // clau: [identificador, descripció, enquadrament]
  const F = {
    sworksFlota: ['1779098673667-95dfffc20620', 'Bicicletes S-Works de carretera amb rodes Roval', '35% 50%'],
    sworksRodes: ['1779098613068-6e380941dd39', 'Fila de bicicletes de competició S-Works', '60% 50%'],
    sworksDetall: ['1757990175071-409516bdf6d9', 'Detall d’una S-Works en marxa', '50% 50%'],
    sworksCorredor: ['1754833508114-0bad5dba8196', 'Ciclista amb una S-Works negra', '50% 55%'],
    vermella: ['1656166220055-0013ffc92a49', 'Bicicleta Specialized de carretera vermella', '50% 55%'],
    garatge: ['1734454047919-b8584291a735', 'Bicicleta Specialized de carretera davant d’una porta', '50% 55%'],
    allezVermella: ['1727446297386-4539abd8ab48', 'Specialized vermella d’alumini recolzada en una paret', '55% 55%'],
    allezBlanca: ['1648514526744-e9dbb296c163', 'Specialized vermella i blanca', '50% 50%'],
    cruxCamp: ['1573556525222-787b89c9b3a2', 'Specialized de gravel sobre l’herba', '50% 55%'],
    cruxFusta: ['1573556585828-859c7926f30b', 'Specialized de ciclocròs davant d’una paret de fusta', '50% 70%'],
    rigida: ['1631067764149-f71fd6601a42', 'Mountain bike Specialized rígida', '50% 60%'],
    rigida2: ['1631067764293-3beeb97cfab1', 'Mountain bike Specialized vista de tres quarts', '50% 60%'],
    dh: ['1699882859922-9dfbb67efd63', 'Mountain bike Specialized al bosc', '60% 45%'],
    dh2: ['1699882861400-61b52d48dd0f', 'Mountain bike Specialized de doble suspensió', '50% 55%'],
    basculant: ['1699882860913-5addbb42364e', 'Detall del basculant d’una Specialized', '50% 50%'],
    arbre: ['1596738141905-51e94b519d69', 'Mountain bike de doble suspensió al costat d’un arbre', '50% 65%'],

    port: ['1757677049374-75c0f432ca5f', 'Dos ciclistes en una carretera de muntanya', '50% 60%'],
    capvespre: ['1471506480208-91b3a4cc78be', 'Ciclista en una carretera al capvespre', '50% 60%'],
    revolt: ['1534787238916-9ba6764efd4f', 'Ciclista en un revolt entre boscos', '60% 60%'],
    vall: ['1604355288256-46e6bca6a70f', 'Ciclista en una vall amb muntanyes al fons', '70% 55%'],
    daurat: ['1615845522846-02f89af04c2e', 'Ciclistes amb llum daurada', '50% 55%'],
    pluja: ['1687860910109-fb6c7a6c8a6b', 'Ciclista en un revolt mullat', '55% 60%'],
    neu: ['1699389359830-7b49eac067ad', 'Ciclista pujant un port amb neu als cims', '35% 60%'],
    grup: ['1765468361531-7d5d4793a360', 'Grup de ciclistes rodant junts', '50% 60%'],
    ascens: ['1761644593163-146d31f1d86a', 'Ciclistes pujant entre muntanyes', '65% 45%'],

    sorra: ['1595525491210-ae5556191bf4', 'Ciclista de gravel en un corriol de sorra', '45% 40%'],
    bikepacking: ['1785711922027-564ddf74a283', 'Bicicleta carregada en un camí de muntanya', '55% 65%'],
    pista: ['1700554820427-a54103b58038', 'Pista de terra entre prats d’alta muntanya', '50% 60%'],
    boira: ['1635702961175-f6949dded992', 'Ciclista de gravel amb boira al matí', '45% 60%'],
    pinar: ['1663515994080-e0615f6a047c', 'Ciclista en una pista dins del bosc', '65% 55%'],

    salt: ['1627044185459-09e6dbc39444', 'Salt amb mountain bike al bosc', '50% 40%'],
    sender: ['1766956015285-7f118ae82fce', 'Mountain biker en un corriol tancat', '45% 60%'],
    molsa: ['1603614068906-c1ea9b6819ab', 'Mountain biker entre arbres coberts de molsa', '50% 55%'],
    cartell: ['1769889055367-36ab140fccbc', 'Salt amb mountain bike al costat d’un senyal de corriol', '60% 45%'],
    grupMtb: ['1760462568686-f16dfaf44678', 'Grup de mountain bikers baixant', '50% 55%'],
    fosc: ['1652361561601-8e1fb5ff80ef', 'Ciclista de muntanya en un bosc', '50% 55%'],

    piramide: ['1730948166102-de747f6b0e17', 'Ciclista urbana en bicicleta elèctrica', '65% 65%'],
    carril: ['1606636667096-3db2169f3207', 'Carril bici en una ciutat', '50% 70%'],
    motxilla: ['1594769658591-8e78705afebd', 'Ciclista urbà amb motxilla', '75% 40%'],
    carrer: ['1588777930357-fb171e43f7ae', 'Ciclistes en un carrer de ciutat', '40% 55%'],
    trajecte: ['1657073895095-b050616ab369', 'Trajecte en bicicleta per la ciutat', '55% 55%'],
    passeig: ['1598637992690-f9360aa2f7d8', 'Passeig en bicicleta per un parc', '40% 50%'],
    vora: ['1768347441981-fb1255ca7101', 'Camí asfaltat amb muntanyes al fons', '30% 60%'],

    nena: ['1710811492919-76aa7982141c', 'Nena aprenent a anar en bici', '45% 50%'],
    nenaVermell: ['1578412365707-ef8d351fe299', 'Nena somrient en bicicleta', '50% 30%'],
    petit: ['1606964727512-df0b3123d280', 'Nen amb casc en bicicleta', '60% 35%'],
    nenCasc: ['1662239242863-94965b31c8d4', 'Nen practicant amb la bicicleta', '45% 50%'],

    mans: ['1675798227643-da319f8ee8f7', 'Mans ajustant un eix de pedalier', '45% 50%'],
    eines: ['1760310936486-4dd450aab2a8', 'Paret d’eines d’un taller', '50% 50%'],

    sabates: ['1585186386460-44b7efb12578', 'Parella de sabatilles de ciclisme', '50% 55%'],
    cascos: ['1605738484098-d7c16e7b68d1', 'Ciclistes amb casc i maillot Specialized', '45% 40%'],
    mallot: ['1780451835113-0fd94e7d1a0d', 'Ciclista amb maillot blau', '50% 30%'],
  };

  const m = true, a = false;
  const P = (...l) => l.map(([k, real]) => ({ k, m: real }));
  const PRODUCTE = {
    'tarmac-sl8-pro': P(['vermella', m], ['sworksDetall', m], ['port', a]),
    'tarmac-sl8-expert': P(['sworksCorredor', m], ['revolt', a], ['grup', a]),
    'tarmac-sl8-comp': P(['garatge', m], ['grup', a], ['daurat', a]),
    's-works-aethos-2': P(['sworksFlota', m], ['sworksRodes', m], ['neu', a]),
    'aethos-2-expert': P(['neu', a], ['ascens', a]),
    'roubaix-sl8-comp': P(['capvespre', a], ['pluja', a]),
    'roubaix-sl8-sport': P(['daurat', a], ['revolt', a]),
    'allez-comp': P(['allezBlanca', m], ['grup', a]),
    allez: P(['allezVermella', m], ['vall', a]),
    'diverge-4-pro': P(['bikepacking', a], ['pista', a]),
    'diverge-4-sport-carbon': P(['boira', a], ['bikepacking', a]),
    'diverge-4-comp-alloy': P(['sorra', a], ['pinar', a]),
    'diverge-4-sport-alloy': P(['pinar', a], ['pista', a]),
    'crux-expert': P(['cruxCamp', m], ['sorra', a]),
    'crux-dsw-comp': P(['cruxFusta', m], ['boira', a]),
    's-works-stumpjumper-15': P(['dh2', m], ['basculant', m], ['molsa', a]),
    'stumpjumper-15-comp': P(['arbre', m], ['dh', m], ['sender', a]),
    'epic-8-pro': P(['salt', a], ['grupMtb', a]),
    'epic-8-evo-expert': P(['fosc', a], ['salt', a]),
    chisel: P(['rigida2', m], ['sender', a]),
    'rockhopper-sport': P(['cartell', a], ['molsa', a]),
    rockhopper: P(['rigida', m], ['grupMtb', a]),
    'turbo-levo-4-comp': P(['sender', a], ['molsa', a]),
    'turbo-levo-4-alloy': P(['grupMtb', a], ['fosc', a]),
    'turbo-creo-2-comp': P(['ascens', a], ['pista', a]),
    'turbo-vado-5': P(['piramide', a], ['trajecte', a]),
    'turbo-vado-4': P(['carril', a], ['motxilla', a]),
    'turbo-como': P(['passeig', a], ['carrer', a]),
    'sirrus-x': P(['vora', a], ['motxilla', a]),
    'sirrus-2': P(['trajecte', a], ['carril', a]),
    'jett-24': P(['nenaVermell', a], ['petit', a]),
    'riprock-20': P(['nena', a], ['nenCasc', a]),
  };

  const GRUPS = {
    Cascos: ['cascos', 'Del S-Works Evade al Align: tria’l amb nosaltres i prova-te’l.'],
    Sabatilles: ['sabates', 'La talla i la forma importen. Emprova-les a la botiga.'],
    Sellons: ['garatge', 'Triem l’amplada amb tu perquè passis hores a sobre sense pensar-hi.'],
    'Rodes i cobertes': ['sworksRodes', 'Cobertes per a asfalt, pista i corriol, muntades al taller.'],
    Accessoris: ['bikepacking', 'Bidons, llums i el que fa falta per sortir tranquil.'],
    Roba: ['mallot', 'Mallots i guants pensats per a moltes hores.'],
  };

  const CATEGORIA = {
    bicis: 'sworksFlota', carretera: 'port', gravel: 'bikepacking', muntanya: 'dh',
    electriques: 'sender', urbanes: 'piramide', infantils: 'petit', equipament: 'cascos',
  };

  function url(clau, w) {
    return `https://images.unsplash.com/photo-${F[clau][0]}?auto=format&fit=max&w=${w}&q=78`;
  }
  function img(clau, { sizes = '100vw', cls = '', alt, eager = false, max = 2400 } = {}) {
    const [, descripcio, pos] = F[clau];
    const w = [480, 800, 1200, 1800, 2400].filter((x) => x <= max);
    return `<img class="${cls}" src="${url(clau, Math.min(1200, max))}" srcset="${w.map((x) => `${url(clau, x)} ${x}w`).join(', ')}" sizes="${sizes}" ` +
      `alt="${alt ?? descripcio}" style="object-position:${pos}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }

  /* Vídeos de fons: Mixkit, «Stock Video Free License» (ús comercial permès).
     Atenció: Mixkit també té clips amb llicència restringida; no n'afegiu cap sense mirar-ho. */
  const VIDEOS = {
    turbo: '44322', // dos ciclistes entre arbres
    // PROVISIONAL: salt al bosc; no és una e-bike. Per posar el bo: 'video/enduro.mp4'
    enduro: '44332',
    corriol: '40886', // roda del darrere en un corriol
    muntanya: '44340', // parella rodant de pressa pel bosc
    ciutat: '41875', // parella en un parc de ciutat
    taller: '40891', // peu, pedal i plats
  };
  // [inici, final, velocitat]: només el tros amb acció
  const TALLS = { enduro: [1.9, 5, 0.65] };
  const media = (id, fitxer) =>`https://assets.mixkit.co/videos/${id}/${id}-${fitxer}`;
  // el fitxer del vídeo no es demana fins que es veu (ho fa app.js); mentrestant, la imatge fixa
  // un valor numèric és un clip de Mixkit; una ruta (video/enduro.mp4) és un fitxer propi
  const video = (clau) => {
    const id = VIDEOS[clau], propi = id.includes('/');
    const tall = !propi && TALLS[clau] ? `data-tall="${TALLS[clau].join(',')}"` : '';
    return `<video class="vid" ${tall} muted loop playsinline preload="none" ${propi ? '' :`poster="${media(id, 'thumb-720-0.jpg')}"`} data-src="${propi ? id : media(id, '720.mp4')}" data-petit="${propi ? id : media(id, '360.mp4')}" aria-hidden="true" tabindex="-1"></video>`;
  };

  window.FOTOS = { F, PRODUCTE, GRUPS, CATEGORIA, VIDEOS, url, img, video };
  window.FOTOS_OFICIALS = window.FOTOS_OFICIALS || {};
})();
