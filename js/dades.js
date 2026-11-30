/* =====================================================================
   DADES DE LA BOTIGA I CATÀLEG — tot el que s'ha de revisar és aquí.

   · ref: 'web'   → preu vist en llistats públics (nov. 2026), per confirmar.
   · ref: 'est'   → preu ESTIMAT per a la maqueta, cal substituir-lo.
   · Botigues i horaris: BOTIGUES, més avall (confirmar caps de setmana).
   · Serveis de taller: preus d'exemple.
   · foto: 'img/producte.jpg' → substitueix el dibuix per una foto real.
   ===================================================================== */
(function () {
  'use strict';

  const BOTIGA = {
    nom: 'The Cyclery',
    logo: 'img/logo-fosc.png', // el logo de la botiga sense fons (tools/logo-png.ps1, a partir d'img/logo.jpg)
    adreca: 'Ctra. de Berga, 139',
    poligon: 'Polígon Industrial Sant Isidre',
    poble: '08272 Sant Fruitós de Bages',
    telefon: '938 77 71 09',
    telefonEnllaç: '+34938777109',
    x: 'https://x.com/thecyclery_es',
    coord: [41.75134, 1.863078],
  };

  // 0 = diumenge. Cada franja en minuts des de mitjanit.
  const feiners = (obre, tanca) => ({ 0: [], 1: [[obre, tanca]], 2: [[obre, tanca]], 3: [[obre, tanca]], 4: [[obre, tanca]], 5: [[obre, tanca]], 6: [] });

  // Dades vistes el 30/11/2026: Instagram de Sant Fruitós i Vic; web de TBK Market (Tona).
  // `recollida`: botigues on es pot recollir una comanda de la web.
  const BOTIGUES = [
    {
      id: 'santfruitos', nom: 'Sant Fruitós', que: 'Botiga i taller Specialized', recollida: true,
      adreca: ['Ctra. de Berga, 139', 'Pol. Ind. Sant Isidre', '08272 Sant Fruitós de Bages'],
      telefons: [['Botiga i taller', '938 77 71 09']],
      horari: feiners(720, 1200),
      xarxa: ['@thecyclery_specialized', 'https://www.instagram.com/thecyclery_specialized/'],
      fotos: [['santfruitos-1', 'Interior de la botiga de Sant Fruitós amb una Specialized exposada'], ['santfruitos-3', 'Bicicleta Specialized vermella a la botiga de Sant Fruitós'], ['santfruitos-2', 'S-Works davant del mural de la botiga de Sant Fruitós']],
    },
    {
      id: 'vic', nom: 'Vic', que: 'Botiga i taller', recollida: true,
      adreca: ['C/ Valls, 3', 'Vic (Osona)'],
      telefons: [['Botiga', '934 47 53 01'], ['Taller', '674 32 51 87']],
      horari: feiners(720, 1200),
      xarxa: ['@thecycleryvic', 'https://www.instagram.com/thecycleryvic/'],
      fotos: [['vic-facana', 'Rètol il·luminat de The Cyclery Vic'], ['vic-interior', 'Bicicleta al taller de The Cyclery Vic']],
    },
    {
      id: 'tona', nom: 'Tona', que: 'Tonabikes · TBK Market, bicis d’ocasió i taller', recollida: false,
      adreca: ['C/ Osona, 20', '08551 Tona'],
      telefons: [['Botiga', '938 12 45 30']],
      horari: feiners(600, 1200),
      xarxa: ['tbkmarket.com', 'https://www.tbkmarket.com/'],
      fotos: [['tona-facana', 'Façana de la botiga Tonabikes de Tona'], ['tona-interior-2', 'Interior de la botiga de Tona amb bicicletes exposades'], ['tona-interior-1', 'Zona de roba i accessoris de la botiga de Tona']],
    },
  ];
  BOTIGA.horari = BOTIGUES[0].horari;

  const CATEGORIES = [
    { id: 'carretera', nom: 'Carretera', text: 'Competició, gran fons i les primeres sortides.', tipus: 'aero', colors: ['#c8231b', '#6e0f12'] },
    { id: 'gravel', nom: 'Gravel', text: 'Pistes del Bages, del Moianès i més enllà.', tipus: 'gravel', colors: ['#6f7b55', '#30382a'] },
    { id: 'muntanya', nom: 'Muntanya', text: 'Rígides i dobles per a XC i trail.', tipus: 'fs', colors: ['#e2761b', '#8a2f10'] },
    { id: 'electriques', nom: 'Elèctriques', text: 'Turbo: muntanya, carretera i ciutat.', tipus: 'emtb', colors: ['#2f5d8c', '#132338'] },
    { id: 'urbanes', nom: 'Urbanes', text: 'Per anar a la feina i moure’t cada dia.', tipus: 'fitness', colors: ['#3b3e46', '#15161a'] },
    { id: 'infantils', nom: 'Infantils', text: 'Les primeres bicis, fetes com les grans.', tipus: 'kids', colors: ['#1f9a8a', '#0e4a52'] },
  ];

  const COL = {
    vermell: { nom: 'Vermell competició', c: ['#d1251c', '#6e0f12'] },
    negre: { nom: 'Negre carboni', c: ['#3a3d44', '#141519'] },
    blanc: { nom: 'Blanc os', c: ['#ecebe6', '#b9b8b0'] },
    blau: { nom: 'Blau profund', c: ['#2f5d8c', '#132338'] },
    verd: { nom: 'Verd bosc', c: ['#46745a', '#17302a'] },
    oliva: { nom: 'Oliva', c: ['#7c875c', '#363d2a'] },
    sorra: { nom: 'Sorra', c: ['#cbb38c', '#7f6a4a'] },
    taronja: { nom: 'Taronja foc', c: ['#ee8420', '#9a2f10'] },
    turquesa: { nom: 'Turquesa', c: ['#25ab9a', '#0e4a58'] },
    lila: { nom: 'Prunes', c: ['#7a4a86', '#2b1a3a'] },
    plata: { nom: 'Plata fosa', c: ['#b9bec6', '#454a54'] },
    groc: { nom: 'Groc llum', c: ['#e8c21c', '#a36a0c'] },
  };

  const TALLES = {
    carretera: ['49', '52', '54', '56', '58', '61'],
    mtb: ['XS', 'S', 'M', 'L', 'XL'],
    turbo: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
    urbana: ['XS', 'S', 'M', 'L', 'XL'],
    nen: ['Única'],
  };

  const b = (id, nom, cat, tipus, preu, ref, colors, talles, spec, text, extra = {}) =>
    ({ id, nom, cat, tipus, preu, ref, colors: colors.map((k) => COL[k]), talles: TALLES[talles], spec, text, classe: 'bici', ...extra });

  const BICIS = [
    // Carretera
    b('tarmac-sl8-pro', 'Tarmac SL8 Pro', 'carretera', 'aero', 8999, 'web', ['vermell', 'negre', 'blanc'], 'carretera',
      { quadre: 'Carboni', transmissio: 'SRAM Force AXS', rodes: '700c, perfil alt', us: 'Competició' },
      'La de competició: rígida on empenys, ràpida al pla i lleugera quan la carretera s’enfila.', { destacat: true }),
    b('tarmac-sl8-expert', 'Tarmac SL8 Expert', 'carretera', 'aero', 6999, 'web', ['blau', 'negre', 'blanc'], 'carretera',
      { quadre: 'Carboni', transmissio: 'Shimano Ultegra Di2', rodes: '700c, perfil alt', us: 'Competició' },
      'El caràcter de la Tarmac amb canvi electrònic Ultegra.'),
    b('tarmac-sl8-comp', 'Tarmac SL8 Comp', 'carretera', 'aero', 4199, 'web', ['negre', 'vermell'], 'carretera',
      { quadre: 'Carboni', transmissio: 'SRAM Rival AXS', rodes: '700c', us: 'Competició i marxes' },
      'La porta d’entrada a la Tarmac, amb canvi sense cables.'),
    b('s-works-aethos-2', 'S-Works Aethos 2', 'carretera', 'light', 13499, 'web', ['plata', 'negre'], 'carretera',
      { quadre: 'Carboni FACT, gamma alta', transmissio: 'Electrònica (per confirmar)', rodes: '700c', us: 'Muntanya i plaer' },
      'Per a qui vol la bici més lleugera i neta. Sense compromisos, per a colls llargs.'),
    b('aethos-2-expert', 'Aethos 2 Expert', 'carretera', 'light', 6299, 'web', ['verd', 'sorra'], 'carretera',
      { quadre: 'Carboni', transmissio: 'Shimano Ultegra Di2', rodes: '700c', us: 'Muntanya i plaer' },
      'Lleugeresa i comoditat per pujar a Montserrat sense mirar el rellotge.'),
    b('roubaix-sl8-comp', 'Roubaix SL8 Comp', 'carretera', 'endurance', 4299, 'web', ['blau', 'plata'], 'carretera',
      { quadre: 'Carboni', transmissio: 'Shimano 105 Di2', rodes: '700c, coberta ampla', us: 'Gran fons' },
      'Posició més relaxada i molta absorció per a rutes llargues i asfalt trencat.', { destacat: true }),
    b('roubaix-sl8-sport', 'Roubaix SL8 Sport', 'carretera', 'endurance', 3299, 'web', ['negre', 'oliva'], 'carretera',
      { quadre: 'Carboni', transmissio: 'Shimano 105', rodes: '700c, coberta ampla', us: 'Gran fons' },
      'Còmoda, fiable i preparada per fer quilòmetres.'),
    b('allez-comp', 'Allez Comp', 'carretera', 'road', 1999, 'web', ['vermell', 'plata'], 'carretera',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '700c', us: 'Iniciació i entrenament' },
      'Alumini viu i reactiu per entrenar tot l’any.'),
    b('allez', 'Allez', 'carretera', 'road', 1499, 'web', ['blau', 'blanc', 'negre'], 'carretera',
      { quadre: 'Alumini', transmissio: 'Shimano CUES', rodes: '700c', us: 'Iniciació' },
      'La primera bici de carretera: senzilla, resistent i amb recorregut.'),
    // Gravel
    b('diverge-4-pro', 'Diverge 4 Pro', 'gravel', 'gravel', 7999, 'web', ['lila', 'sorra'], 'carretera',
      { quadre: 'Carboni', transmissio: 'SRAM Force XPLR', rodes: '700c, coberta de gravel', us: 'Aventura i llarga distància' },
      'La gravel gran: estable, amb pas de roda generós i suspensió al davant.'),
    b('diverge-4-sport-carbon', 'Diverge 4 Sport Carbon', 'gravel', 'gravel', 3499, 'web', ['oliva', 'negre'], 'carretera',
      { quadre: 'Carboni', transmissio: 'Shimano GRX 600', rodes: '700c, coberta de gravel', us: 'Gravel i bikepacking' },
      'Carboni i GRX per perdre’s per pistes amb tot l’equipatge.', { destacat: true }),
    b('diverge-4-comp-alloy', 'Diverge 4 Comp Alloy', 'gravel', 'gravel', 2799, 'web', ['sorra', 'blau'], 'carretera',
      { quadre: 'Alumini', transmissio: 'SRAM Apex', rodes: '700c, coberta de gravel', us: 'Gravel' },
      'Polivalent de veritat: entre setmana a la feina, el cap de setmana a la pista.'),
    b('diverge-4-sport-alloy', 'Diverge 4 Sport Alloy', 'gravel', 'gravel', 2299, 'web', ['verd', 'negre'], 'carretera',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '700c, coberta de gravel', us: 'Iniciació al gravel' },
      'La manera més assequible d’entrar a la gamma Diverge.'),
    b('crux-expert', 'Crux Expert', 'gravel', 'gravel', 6999, 'web', ['taronja', 'plata'], 'carretera',
      { quadre: 'Carboni', transmissio: 'SRAM Force XPLR', rodes: '700c', us: 'Gravel race i ciclocròs' },
      'Gravel de cursa: molt lleugera i directa.'),
    b('crux-dsw-comp', 'Crux DSW Comp', 'gravel', 'gravel', 2699, 'web', ['negre', 'turquesa'], 'carretera',
      { quadre: 'Alumini D’Aluisio Smartweld', transmissio: 'SRAM Apex XPLR', rodes: '700c', us: 'Ciclocròs i gravel' },
      'Alumini lleuger per a qui vol competir sense gastar com un professional.'),
    // Muntanya
    b('s-works-stumpjumper-15', 'S-Works Stumpjumper 15 EVO', 'muntanya', 'fs', 12499, 'web', ['negre', 'lila'], 'turbo',
      { quadre: 'Carboni, doble suspensió', transmissio: 'Electrònica (per confirmar)', rodes: 'Trail', us: 'Trail i enduro', suspensio: 'Doble' },
      'El trail en la seva versió més completa.'),
    b('stumpjumper-15-comp', 'Stumpjumper 15 Comp', 'muntanya', 'fs', 4999, 'est', ['verd', 'sorra'], 'turbo',
      { quadre: 'Carboni, doble suspensió', transmissio: 'Per confirmar', rodes: 'Trail', us: 'Trail', suspensio: 'Doble' },
      'Segura a la baixada i amb ganes de pujar. La doble per sortir a tot arreu.', { destacat: true }),
    b('epic-8-pro', 'Epic 8 Pro', 'muntanya', 'fs', 9500, 'web', ['vermell', 'blanc'], 'mtb',
      { quadre: 'Carboni, doble suspensió', transmissio: 'Per confirmar', rodes: '29"', us: 'XC competició', suspensio: 'Doble' },
      'Pensada per al cronòmetre: reactiva, lleugera i eficient.'),
    b('epic-8-evo-expert', 'Epic 8 EVO Expert', 'muntanya', 'fs', 5999, 'web', ['taronja', 'negre'], 'mtb',
      { quadre: 'Carboni, doble suspensió', transmissio: 'Per confirmar', rodes: '29"', us: 'XC i trail lleuger', suspensio: 'Doble' },
      'XC amb més recorregut i més diversió quan el camí es complica.'),
    b('chisel', 'Chisel Hardtail', 'muntanya', 'hardtail', 1999, 'est', ['turquesa', 'negre'], 'mtb',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '29"', us: 'XC', suspensio: 'Davantera' },
      'Rígida d’alumini amb ànima de competició.'),
    b('rockhopper-sport', 'Rockhopper Sport 29', 'muntanya', 'hardtail', 849, 'est', ['blau', 'vermell', 'negre'], 'mtb',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '29"', us: 'Iniciació', suspensio: 'Davantera' },
      'Un pas endavant per fer camins cada setmana.'),
    b('rockhopper', 'Rockhopper 29', 'muntanya', 'hardtail', 649, 'web', ['verd', 'groc', 'negre'], 'mtb',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '29"', us: 'Iniciació', suspensio: 'Davantera' },
      'La clàssica per començar a la muntanya.'),
    // Elèctriques
    b('turbo-levo-4-comp', 'Turbo Levo 4 Comp', 'electriques', 'emtb', 7999, 'web', ['blau', 'sorra'], 'turbo',
      { quadre: 'Carboni, doble suspensió', transmissio: 'Per confirmar', rodes: 'Trail', us: 'e-MTB', motor: 'Assistència Turbo', suspensio: 'Doble' },
      'Més pujades, més baixades. L’e-MTB de referència per a sortides llargues.', { destacat: true, motor: true }),
    b('turbo-levo-4-alloy', 'Turbo Levo 4 Alloy', 'electriques', 'emtb', 5499, 'web', ['negre', 'taronja'], 'turbo',
      { quadre: 'Alumini, doble suspensió', transmissio: 'Per confirmar', rodes: 'Trail', us: 'e-MTB', motor: 'Assistència Turbo', suspensio: 'Doble' },
      'La Levo en alumini, amb el mateix esperit.', { motor: true }),
    b('turbo-creo-2-comp', 'Turbo Creo 2 Comp E5', 'electriques', 'eroad', 4599, 'web', ['oliva', 'plata'], 'carretera',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '700c, coberta ampla', us: 'Carretera i gravel', motor: 'Assistència Turbo SL' },
      'Assistència discreta per aguantar la roda del grup.', { motor: true }),
    b('turbo-vado-5', 'Turbo Vado 5.0', 'electriques', 'ecity', 4499, 'web', ['negre', 'blanc'], 'urbana',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: 'Urbanes amb guardafangs', us: 'Ciutat i trajectes', motor: 'Assistència Turbo' },
      'Equipada de sèrie per substituir el cotxe: llums, guardafangs i portaequipatge.', { motor: true }),
    b('turbo-vado-4', 'Turbo Vado 4.0', 'electriques', 'ecity', 3299, 'web', ['verd', 'plata'], 'urbana',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: 'Urbanes amb guardafangs', us: 'Ciutat i trajectes', motor: 'Assistència Turbo' },
      'Per anar de Manresa a la feina sense arribar suat.', { motor: true }),
    b('turbo-como', 'Turbo Como', 'electriques', 'ecomo', 3499, 'est', ['turquesa', 'sorra'], 'urbana',
      { quadre: 'Alumini, accés baix', transmissio: 'Per confirmar', rodes: 'Urbanes amples', us: 'Passeig i encàrrecs', motor: 'Assistència Turbo' },
      'Quadre baix, posició dreta i molta comoditat.', { motor: true }),
    // Urbanes
    b('sirrus-x', 'Sirrus X 3.0', 'urbanes', 'fitness', 999, 'est', ['oliva', 'negre'], 'urbana',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: 'Coberta mixta', us: 'Ciutat i camins' },
      'Urbana amb cobertes per sortir de l’asfalt quan et ve de gust.'),
    b('sirrus-2', 'Sirrus 2.0', 'urbanes', 'fitness', 749, 'est', ['blau', 'blanc'], 'urbana',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: 'Coberta d’asfalt', us: 'Ciutat i forma física' },
      'Àgil i pràctica per al dia a dia.'),
    // Infantils
    b('jett-24', 'Jett 24', 'infantils', 'kids', 549, 'est', ['lila', 'turquesa'], 'nen',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '24"', us: 'D’uns 8 a 11 anys' },
      'Lleugera i fàcil de portar, perquè en vulguin més.'),
    b('riprock-20', 'Riprock 20', 'infantils', 'kids', 499, 'est', ['taronja', 'verd'], 'nen',
      { quadre: 'Alumini', transmissio: 'Per confirmar', rodes: '20" amples', us: 'D’uns 6 a 9 anys' },
      'Rodes grosses i molta confiança per als primers camins.'),
  ];

  const MARCA_COL = {
    negre: { nom: 'Negre', c: ['#2b2d33'] }, vermell: { nom: 'Vermell', c: ['#cf261d'] }, blanc: { nom: 'Blanc', c: ['#dcdbd6'] },
    blau: { nom: 'Blau', c: ['#2f5d8c'] }, verd: { nom: 'Verd', c: ['#4b7459'] }, taronja: { nom: 'Taronja', c: ['#e8801f'] },
  };
  const e = (id, nom, tipus, grup, preu, ref, colors, talles, text, extra = {}) =>
    ({ id, nom, cat: 'equipament', grup, tipus, preu, ref, colors: colors.map((k) => MARCA_COL[k]), talles, text, classe: 'equip', spec: { tipus: grup }, ...extra });

  const EQUIP = [
    e('evade-3', 'Casc S-Works Evade 3', 'casc', 'Cascos', 289, 'est', ['blanc', 'negre', 'vermell'], ['S', 'M', 'L'], 'Aerodinàmic i ventilat, per anar de pressa.'),
    e('prevail-3', 'Casc S-Works Prevail 3', 'casc', 'Cascos', 289.95, 'web', ['vermell', 'negre', 'blanc'], ['S', 'M', 'L'], 'El més airejat per als dies de calor.', { destacat: true }),
    e('align-ii', 'Casc Align II MIPS', 'casc', 'Cascos', 55, 'web', ['negre', 'blau', 'blanc'], ['S/M', 'M/L', 'XL'], 'Protecció amb MIPS a un preu contingut.'),
    e('sworks-torch', 'Sabatilles S-Works Torch', 'sabata', 'Sabatilles', 425, 'est', ['blanc', 'negre', 'vermell'], ['40', '41', '42', '43', '44', '45', '46'], 'Sola rígida de carboni i ajust Body Geometry.'),
    e('torch-1', 'Sabatilles Torch 1.0', 'sabata', 'Sabatilles', 99.99, 'web', ['negre', 'blanc'], ['39', '40', '41', '42', '43', '44', '45', '46'], 'Les primeres automàtiques, còmodes i resistents.', { destacat: true }),
    e('power-expert', 'Selló Power Expert', 'selli', 'Sellons', 165, 'web', ['negre'], ['143 mm', '155 mm'], 'Selló curt Body Geometry. T’ajudem a triar l’amplada.', { destacat: true }),
    e('purist', 'Bidó Purist 650 ml', 'bido', 'Accessoris', 14, 'est', ['blanc', 'negre', 'vermell', 'blau'], ['650 ml'], 'Sense gust de plàstic i fàcil de netejar.'),
    e('pathfinder', 'Coberta Pathfinder Pro', 'pneumatic', 'Rodes i cobertes', 59, 'est', ['negre'], ['700×38', '700×42', '700×47'], 'Rodament ràpid per a pista compacta.'),
    e('turbo-cotton', 'Coberta Turbo Cotton', 'pneumatic', 'Rodes i cobertes', 85, 'est', ['taronja'], ['700×26', '700×28'], 'Carcassa de cotó per a carretera.'),
    e('llum-stix', 'Joc de llums Stix', 'llum', 'Accessoris', 45, 'est', ['negre'], ['Davant i darrere'], 'Petits, recarregables per USB i es veuen de lluny.', { destacat: true }),
    e('guants-bg', 'Guants Body Geometry', 'guant', 'Roba', 35, 'est', ['negre', 'vermell', 'blau'], ['S', 'M', 'L', 'XL'], 'Encoixinat on toca per evitar mans adormides.'),
    e('maillot', 'Maillot màniga curta', 'maillot', 'Roba', 90, 'est', ['vermell', 'blau', 'verd', 'negre'], ['XS', 'S', 'M', 'L', 'XL'], 'Teixit lleuger i tres butxaques al darrere.'),
  ];

  const SERVEIS = [
    { id: 'basica', nom: 'Posada a punt', preu: 35, durada: '1 h', text: 'Ajust de canvis i frens, pressions, cargoleria i greixatge de cadena.' },
    { id: 'completa', nom: 'Revisió completa', preu: 75, durada: 'mig dia', text: 'Desmuntatge i neteja de transmissió, rodaments, centrat de rodes i prova.', destacat: true },
    { id: 'turbo', nom: 'Revisió e-bike', preu: 65, durada: 'mig dia', text: 'Revisió mecànica, diagnosi del sistema Turbo i actualització de programari.' },
    { id: 'suspensio', nom: 'Manteniment de suspensió', preu: 110, durada: '2–3 dies', text: 'Canvi d’olis i retens de forquilla o amortidor.' },
    { id: 'tubeless', nom: 'Muntatge tubeless', preu: 25, durada: '1 h', text: 'Per roda: cinta, vàlvula i líquid segellant.' },
    { id: 'frens', nom: 'Sagnat de frens', preu: 30, durada: '1 h', text: 'Per fre: líquid nou i comprovació de pastilles i disc.' },
    { id: 'fit', nom: 'Body Geometry Fit', preu: 180, durada: '2–3 h', text: 'Estudi biomecànic: mobilitat, selló, cales, alçada i abast.', fit: true },
  ];

  window.DADES = { BOTIGA, BOTIGUES, CATEGORIES, BICIS, EQUIP, SERVEIS, PRODUCTES: [...BICIS, ...EQUIP] };
})();
