/* ═══════════════════════════════════════════════════════════════════════════
   Caro usufruitore, per questa pagina purtroppo, come puoi notare, non sono stato l'unico autore. è troppo complesso gestire tutto quindi gli ho dato un semplice file fatto da me e gli ho detto di crearmi tutti i modulatori possibli ed inimmaginabili. Risultato? la metà delle cose non so cosa facciano, ma in ogni caso ora è esattamente come lo volevo e come me lo ero immaginato, quindi godo, tanto è una pagina che verrà aperta solo ed unicamente da me, non verrà mai usata per i countdown di capodanno, però volevo farla comunque quindi eccola qua. se volete capire come funziona, non ci riuscirete, ci sono3000000000 variabili inutili.

   FUOCHI D'ARTIFICIO ASCII  —  sfondo animato
   Tutti i parametri modificabili sono in cima al file.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── ELEMENTO / ASPETTO ─────────────────────────────────────────────────── */
const FUOCHI_ELEMENT_ID = "fuochi"; // id del <pre> che fa da sfondo
const FUOCHI_AUTO_CREATE = true; // se il <pre> non esiste, lo crea da solo (a tutto schermo, dietro la pagina)
const FUOCHI_OPACITY = 0.9; // (0.1 = quasi invisibile, 1.0 = solido)
const FUOCHI_BACKGROUND = "#05060f"; // sfondo (solo se il <pre> viene creato dallo script)
const FUOCHI_FONT_SIZE = "14px"; // dimensione caratteri (solo se creato dallo script)
const FUOCHI_FPS = 30; // fotogrammi al secondo (più basso = più "ASCII" e più leggero)

/* ── FREQUENZA DEI LANCI ────────────────────────────────────────────────── */
const LAUNCHES_PER_SECOND = 0.7; // lanci medi al secondo (0.5 = uno ogni 2 s, 3 = tre al secondo)
const LAUNCH_RANDOMNESS = 0.6; // 0 = intervalli perfettamente regolari, 1 = completamente casuali
const SALVO_CHANCE = 0.2; // probabilità che un lancio sia una salva (più razzi insieme)
const SALVO_MIN = 2; // razzi minimi in una salva
const SALVO_MAX = 3; // razzi massimi in una salva
const MAX_ROCKETS = 12; // massimo di razzi contemporanei
const MAX_PARTICLES = 3500; // limite di sicurezza per le prestazioni

/* ── RAZZI: PARTENZA DAL CENTRO, TRAIETTORIA A PARABOLA ─────────────────────
   Il razzo parte vicino al centro, sale lungo una parabola verso sinistra o
   destra ed esplode nel punto più alto della traiettoria.                      */
const LAUNCH_CENTER_X = 0.5; // punto di partenza medio (0 = sinistra, 0.5 = centro, 1 = destra)
const LAUNCH_SPREAD = 0.06; // dispersione della partenza attorno al centro (frazione della larghezza)
const REACH_MIN = 0.0; // distanza orizzontale minima percorsa (frazione della larghezza)
const REACH_MAX = 0.3; // distanza orizzontale massima (0.5 = arriva al bordo)
const ALTERNATE_SIDE_CHANCE = 0.6; // probabilità di cambiare lato rispetto al razzo precedente (0.5 = a caso)
const EXPLODE_HEIGHT_MIN = 0.35; // altezza minima di esplosione (frazione dello schermo dal basso)
const EXPLODE_HEIGHT_MAX = 0.82; // altezza massima di esplosione
const ROCKET_FLIGHT_TIME_MIN = 1.2; // secondi di volo minimi
const ROCKET_FLIGHT_TIME_MAX = 2.5; // secondi di volo massimi
const TRAIL_DENSITY = 0.9; // scintille di scia per ogni carattere percorso dal razzo
const TRAIL_LIFE_MIN = 0.35; // durata minima delle scintille di scia (s)
const TRAIL_LIFE_MAX = 0.75; // durata massima delle scintille di scia (s)
const TRAIL_CHARS = ".'`:"; // caratteri della scia
const ROCKET_COLOR = [255, 235, 190]; // colore della testa del razzo [R,G,B]
const TRAIL_COLOR = [255, 170, 80]; // colore della scia del razzo [R,G,B]

/* ── ESPLOSIONI ─────────────────────────────────────────────────────────── */
const EXPLOSION_RADIUS_MIN = 0.14; // raggio minimo (frazione dell'altezza schermo)
const EXPLOSION_RADIUS_MAX = 0.32; // raggio massimo
const PARTICLES_MIN = 70; // scintille minime per esplosione (scalate in base alla dimensione)
const PARTICLES_MAX = 150; // scintille massime per esplosione
const PARTICLE_LIFE_MIN = 1.4; // durata minima delle scintille (s)
const PARTICLE_LIFE_MAX = 2.4; // durata massima delle scintille (s)
const DRAG = 1.8; // attrito dell'aria: più alto = la scintilla frena prima
const GRAVITY = 0.05; // gravità (altezze di schermo / s²): più alto = cadono prima
const WIND = 0; // vento orizzontale (caratteri/secondo, negativo = verso sinistra)
const EXPLOSION_FLASH = true; // breve lampo bianco al momento dello scoppio
const PARTICLE_CHARS = "@#*+:."; // dal più brillante (nascita) al più debole (morte)

/* ── ESPLOSIONE A NUVOLA ────────────────────────────────────────────────────
   Nube tonda e fitta: centro di un colore più caldo, bordi più chiari.
   I colori di centro/bordo si impostano per ciascun colore in COLORS.          */
const CLOUD_DENSITY = 1.6; // quante scintille in più rispetto a un'esplosione normale
const CLOUD_SIZE = 1.1; // dimensione della nuvola rispetto al raggio base
const CLOUD_LOBES = 0.2; // irregolarità del contorno (0 = cerchio perfetto, 0.3 = molto "a nuvola")
const CLOUD_GRADIENT_STEPS = 4; // sfumature dal centro al bordo (più alte = gradiente più morbido)

/* ── COLORI ─────────────────────────────────────────────────────────────────
   on:   true/false → il colore può essere usato o no
   rgb:  colore principale (usato dagli stili non a nuvola e a metà nuvola)
   core: colore CALDO del centro della nuvola   (facoltativo: se manca viene calcolato)
   edge: colore CHIARO dei bordi della nuvola   (facoltativo: se manca viene calcolato)
   Aggiungi/rimuovi righe a piacere. Se li disattivi tutti, i fuochi saranno bianchi. */
const COLORS = {
  rosso:   { on: true, rgb: [255, 70, 70],   core: [255, 110, 30],  edge: [255, 200, 200] },
  arancio: { on: true, rgb: [255, 150, 40],  core: [255, 80, 20],   edge: [255, 225, 170] },
  oro:     { on: true, rgb: [255, 205, 70],  core: [255, 150, 30],  edge: [255, 245, 190] },
  verde:   { on: true, rgb: [90, 255, 120],  core: [210, 255, 60],  edge: [200, 255, 215] },
  ciano:   { on: true, rgb: [70, 230, 255],  core: [110, 255, 200], edge: [200, 245, 255] },
  blu:     { on: true, rgb: [90, 125, 255],  core: [170, 110, 255], edge: [200, 215, 255] },
  viola:   { on: true, rgb: [190, 90, 255],  core: [255, 80, 200],  edge: [235, 205, 255] },
  rosa:    { on: true, rgb: [255, 100, 200], core: [255, 70, 110],  edge: [255, 210, 235] },
  bianco:  { on: true, rgb: [255, 255, 255], core: [255, 225, 150], edge: [255, 255, 255] },
};
const DUAL_COLOR_CHANCE = 0.5; // probabilità che un'esplosione (non a nuvola) usi due colori
const MULTICOLOR_CHANCE = 0.1; // probabilità di esplosione "arcobaleno" (non a nuvola)
const FADE_COLOR = true; // le scintille sfumano di colore man mano che si spengono
const BRIGHTNESS_LEVELS = 5; // livelli di luminosità (più alti = sfumatura più morbida, DOM più pesante)

/* ── STILI DI ESPLOSIONE ────────────────────────────────────────────────────
   on: attivo/disattivo   weight: quanto spesso compare rispetto agli altri
   (la nuvola ha un peso molto più alto: è la forma principale)                 */
const STYLES = {
  nuvola:       { on: true, weight: 16 },  // nube piena: centro caldo, bordi chiari
  peonia:       { on: true, weight: 2.5 }, // sfera a guscio
  anello:       { on: true, weight: 1.2 }, // anello inclinato
  doppioAnello: { on: true, weight: 1 },   // due anelli concentrici
  crisantemo:   { on: true, weight: 1 },   // 2-3 anelli concentrici bicolore
  salice:       { on: true, weight: 2.2 }, // lunghe scie che cadono
  palma:        { on: true, weight: 1 },   // bracci con scia, come una palma
  croce:        { on: true, weight: 0.6 }, // croce a 4 bracci
  cuore:        { on: true, weight: 0.3 }, // cuore
  scoppiettio:  { on: true, weight: 8 },   // scoppietta in mini-esplosioni
  glitter:      { on: true, weight: 5 },   // scintillio lampeggiante
};

/* ═══════════════════════════════════════════════════════════════════════════
   MOTORE
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ── Elemento schermo ── */
  let screen = document.getElementById(FUOCHI_ELEMENT_ID);
  if (!screen && FUOCHI_AUTO_CREATE) {
    screen = document.createElement("pre");
    screen.id = FUOCHI_ELEMENT_ID;
    screen.style.cssText =
      "position:fixed;inset:0;margin:0;padding:0;overflow:hidden;z-index:-1;" +
      "pointer-events:none;user-select:none;white-space:pre;" +
      "font-family:'Courier New',monospace;line-height:1;" +
      "font-size:" + FUOCHI_FONT_SIZE + ";background:" + FUOCHI_BACKGROUND + ";";
    document.body.appendChild(screen);
  }
  if (!screen) return;
  screen.style.opacity = FUOCHI_OPACITY;

  /* ── Colori e palette ── */
  const palette = []; // elenco di [R,G,B]; l'indice è l'id colore
  const addColor = (rgb) => palette.push(rgb) - 1;
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  const S = Math.max(2, Math.floor(CLOUD_GRADIENT_STEPS));
  const colorObjs = Object.keys(COLORS)
    .filter((k) => COLORS[k].on)
    .map((k) => {
      const c = COLORS[k];
      const core = c.core || lerp(c.rgb, [255, 150, 40], 0.4);
      const edge = c.edge || lerp(c.rgb, [255, 255, 255], 0.55);
      const grad = [];
      for (let s = 0; s < S; s++) {
        const t = s / (S - 1); // 0 = centro, 1 = bordo
        grad.push(addColor(t < 0.5 ? lerp(core, c.rgb, t * 2) : lerp(c.rgb, edge, (t - 0.5) * 2)));
      }
      return { base: addColor(c.rgb), grad };
    });
  const ROCKET_ID = addColor(ROCKET_COLOR);
  const TRAIL_ID = addColor(TRAIL_COLOR);
  const WHITE_ID = addColor([255, 255, 255]);
  if (!colorObjs.length) colorObjs.push({ base: WHITE_ID, grad: new Array(S).fill(WHITE_ID) });

  const L = Math.max(1, Math.floor(BRIGHTNESS_LEVELS));
  const classPrefix = "fw-" + FUOCHI_ELEMENT_ID + "-";
  (function buildPaletteCSS() {
    let css = "";
    for (let id = 0; id < palette.length; id++) {
      for (let l = 1; l <= L; l++) {
        const f = L === 1 ? 1 : 0.25 + (0.75 * (l - 1)) / (L - 1);
        const c = palette[id].map((v) => Math.round(v * f));
        css += "." + classPrefix + (id * L + (l - 1)) + "{color:rgb(" + c.join(",") + ")}";
      }
    }
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
  })();

  /* ── Stato ── */
  let cols = 80, rows = 24, ASPECT = 2, Hw = 48; // Hw = altezza in "unità quadrate"
  let cch = [], ccol = new Int16Array(0);
  const rockets = [];
  let parts = [];
  let launchTimer = 0.25;
  let lastSide = Math.random() < 0.5 ? -1 : 1;
  let lastTime = performance.now();
  let lastDraw = 0;
  const frameInterval = 1000 / Math.max(1, FUOCHI_FPS);

  /* ── Helper ── */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clampInt = (v, lo, hi, def) =>
    Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : def;

  /* ── Misura dei caratteri (come in costellazione.js) ── */
  const measureSpan = document.createElement("span");
  measureSpan.textContent = 'XAWQOLRJNM()!"#%&<>|jiqpf?+[]o';
  Object.assign(measureSpan.style, {
    position: "absolute", left: "-9999px", top: "-9999px",
    visibility: "hidden", whiteSpace: "pre",
    fontFamily: getComputedStyle(screen).fontFamily,
    fontSize: getComputedStyle(screen).fontSize,
  });
  document.body.appendChild(measureSpan);

  function getCharSize() {
    const cs = getComputedStyle(screen);
    const w = measureSpan.getBoundingClientRect().width / 30;
    const lh = parseFloat(cs.lineHeight);
    const fs = parseFloat(cs.fontSize) || 12;
    return {
      w: Number.isFinite(w) && w > 0 ? w : 0.6 * fs,
      h: Number.isFinite(lh) && lh > 0 ? lh : fs,
    };
  }

  function resize() {
    const { w, h } = getCharSize();
    cols = clampInt(window.innerWidth / w, 10, 600, 80);
    rows = clampInt(window.innerHeight / h, 10, 400, 24);
    ASPECT = h / w; // un carattere è alto ASPECT volte la sua larghezza
    Hw = rows * ASPECT; // coordinate "quadrate": x in colonne, y in righe*ASPECT
    cch = new Array(rows * cols).fill(" ");
    ccol = new Int16Array(rows * cols).fill(-1);
    rockets.length = 0;
    parts = [];
  }

  /* ── Particelle ── */
  function speedFor(dist, life, drag) {
    // velocità iniziale necessaria per percorrere "dist" in "life" secondi con attrito esponenziale
    if (drag <= 0.0001) return dist / life;
    return (dist * drag) / (1 - Math.exp(-drag * life));
  }

  function addP(x, y, vx, vy, life, color, o) {
    if (parts.length >= MAX_PARTICLES) return;
    o = o || {};
    parts.push({
      x, y, vx, vy, life, max: life, color,
      drag: o.drag !== undefined ? o.drag : DRAG,
      grav: o.grav !== undefined ? o.grav : 1,
      trail: o.trail || 0, // scintille di scia al secondo
      trailAcc: 0,
      twinkle: o.twinkle || 0,
      crackle: !!o.crackle,
      chars: o.chars || PARTICLE_CHARS,
    });
  }

  /* ── Stili di esplosione (c = contesto: x,y,R,life,n,k1,k2,c1,c2,col) ── */
  function shell(c, frac0, frac1, o) {
    for (let i = 0; i < c.n; i++) {
      const a = rnd(0, Math.PI * 2);
      const f = rnd(frac0, frac1);
      const v = speedFor(c.R * f, c.life, (o && o.drag) || DRAG);
      addP(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, c.life * rnd(0.9, 1.1), c.col(i), o);
    }
  }

  function ring(c, scale, color, tilt, rot, count, o) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const vx = Math.cos(a), vy = Math.sin(a) * tilt;
      const rx = vx * Math.cos(rot) - vy * Math.sin(rot);
      const ry = vx * Math.sin(rot) + vy * Math.cos(rot);
      const v = speedFor(c.R * scale, c.life, DRAG);
      addP(c.x, c.y, rx * v, ry * v, c.life, color, o);
    }
  }

  function placed(c, px, py, color, o) {
    // particella che si ferma (per attrito) in (px,py) relativo al centro
    const k = speedFor(1, c.life, DRAG);
    addP(c.x, c.y, px * k, py * k, c.life * rnd(0.97, 1.03), color, o);
  }

  const styleFns = {
    nuvola(c) {
      // nube piena dal contorno irregolare; colore per distanza dal centro: caldo → chiaro
      const n = Math.floor(c.n * CLOUD_DENSITY);
      const ph1 = rnd(0, Math.PI * 2), ph2 = rnd(0, Math.PI * 2);
      const grad = c.k1.grad;
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2);
        const lobe = 1 + CLOUD_LOBES * (0.6 * Math.sin(3 * a + ph1) + 0.4 * Math.sin(5 * a + ph2));
        const f = Math.sqrt(Math.random()) * lobe;
        const v = speedFor(c.R * CLOUD_SIZE * f, c.life, DRAG);
        const color = grad[Math.min(S - 1, Math.floor(Math.min(f, 0.999) * S))];
        addP(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, c.life * rnd(0.85, 1.1), color, { grav: 0.8 });
      }
    },
    peonia(c) { shell(c, 0.82, 1.0); },
    anello(c) {
      ring(c, 1, c.c1, rnd(0.25, 1), rnd(0, Math.PI), Math.floor(c.n * 0.6), { grav: 0.6 });
    },
    doppioAnello(c) {
      const tilt = rnd(0.3, 1), rot = rnd(0, Math.PI);
      ring(c, 1, c.c1, tilt, rot, Math.floor(c.n * 0.55), { grav: 0.6 });
      ring(c, 0.55, c.c2 === c.c1 ? WHITE_ID : c.c2, tilt, rot, Math.floor(c.n * 0.35), { grav: 0.6 });
    },
    crisantemo(c) {
      const rings = rint(2, 3), rot = rnd(0, Math.PI * 2);
      const per = Math.max(10, Math.round(c.n / rings));
      for (let r = 0; r < rings; r++) {
        const color = r % 2 === 1 && c.c2 !== c.c1 ? c.c2 : r % 2 === 1 ? WHITE_ID : c.c1;
        ring(c, 0.4 + r * 0.32, color, 1, rot + r * 0.1, per, { grav: 0.6 });
      }
    },
    salice(c) {
      c.life *= 1.7; c.n = Math.floor(c.n * 0.8);
      shell(c, 0.7, 1.0, { drag: 1.1, grav: 2.2, trail: 22, chars: "*+:." });
    },
    palma(c) {
      const arms = rint(5, 8), base = rnd(0, Math.PI * 2);
      for (let a = 0; a < arms; a++) {
        const ang = base + (a * Math.PI * 2) / arms + rnd(-0.12, 0.12);
        for (let j = 0; j < 9; j++) {
          const f = 0.35 + 0.65 * (j / 8);
          const v = speedFor(c.R * f, c.life * 1.2, DRAG);
          addP(c.x, c.y, Math.cos(ang) * v, Math.sin(ang) * v, c.life * 1.2, c.c1,
            { grav: 1.2, trail: j === 8 ? 14 : 0 });
        }
      }
    },
    croce(c) {
      const rot = rnd(0, Math.PI * 2);
      for (let d = 0; d < 4; d++) {
        const ang = rot + (d * Math.PI) / 2;
        for (let j = 0; j < 10; j++) {
          const f = 0.3 + 0.7 * (j / 9);
          const aa = ang + rnd(-0.05, 0.05);
          const v = speedFor(c.R * f, c.life, DRAG);
          addP(c.x, c.y, Math.cos(aa) * v, Math.sin(aa) * v, c.life * rnd(0.95, 1.05), c.c1, { grav: 0.7 });
        }
      }
    },
    cuore(c) {
      const s = c.R / 17, n = rint(60, 90);
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        placed(c, hx * s, -hy * s, c.c1, { grav: 0.35 });
        if (i % 2 === 0) placed(c, hx * s * 0.55, -hy * s * 0.55, c.c2 === c.c1 ? WHITE_ID : c.c2, { grav: 0.35 });
      }
    },
    scoppiettio(c) {
      c.life *= 1.2; c.n = Math.floor(c.n * 0.7);
      shell(c, 0.5, 1.0, { crackle: true, chars: "*#+:." });
    },
    glitter(c) {
      c.life *= 1.5; c.n = Math.floor(c.n * 1.1);
      shell(c, 0.4, 1.0, { grav: 1.4, twinkle: 0.4, chars: "*+*'." });
    },
  };

  function pickStyle() {
    const names = Object.keys(STYLES).filter((k) => STYLES[k].on && styleFns[k]);
    if (!names.length) return "nuvola";
    let tot = 0;
    names.forEach((k) => (tot += Math.max(0, STYLES[k].weight)));
    let r = Math.random() * tot;
    for (const k of names) { r -= Math.max(0, STYLES[k].weight); if (r <= 0) return k; }
    return names[names.length - 1];
  }

  function explode(x, y) {
    const R = Math.min(rnd(EXPLOSION_RADIUS_MIN, EXPLOSION_RADIUS_MAX) * Hw, cols * 0.45);
    const size = Math.max(0.6, Math.min(1.4, R / (0.22 * Hw)));
    const k1 = pick(colorObjs);
    const k2 = Math.random() < DUAL_COLOR_CHANCE ? pick(colorObjs) : k1;
    const multi = Math.random() < MULTICOLOR_CHANCE;
    const ctx = {
      x, y, R,
      life: rnd(PARTICLE_LIFE_MIN, PARTICLE_LIFE_MAX),
      n: Math.floor(rint(PARTICLES_MIN, PARTICLES_MAX) * size),
      k1, k2, c1: k1.base, c2: k2.base,
      col: (i) => (multi ? pick(colorObjs).base : k2 !== k1 && i % 2 ? k2.base : k1.base),
    };

    if (EXPLOSION_FLASH) {
      addP(x, y, 0, 0, 0.14, WHITE_ID, { drag: 0, grav: 0, chars: "@" });
      [[-1, 0], [1, 0], [0, -ASPECT], [0, ASPECT]].forEach((d) =>
        addP(x + d[0], y + d[1], 0, 0, 0.1, WHITE_ID, { drag: 0, grav: 0, chars: "*" }));
    }
    styleFns[pickStyle()](ctx);
  }

  /* ── Razzi (traiettoria parabolica: apice = punto di esplosione) ── */
  function launch() {
    if (rockets.length >= MAX_ROCKETS) return;
    const H = rnd(EXPLODE_HEIGHT_MIN, EXPLODE_HEIGHT_MAX) * Hw;
    const T = rnd(ROCKET_FLIGHT_TIME_MIN, ROCKET_FLIGHT_TIME_MAX);

    const side = Math.random() < ALTERNATE_SIDE_CHANCE ? -lastSide : lastSide;
    lastSide = side;

    const x0 = cols * (LAUNCH_CENTER_X + ((rnd(-1, 1) + rnd(-1, 1)) / 2) * LAUNCH_SPREAD);
    const tx = Math.max(cols * 0.04, Math.min(cols * 0.96, x0 + side * rnd(REACH_MIN, REACH_MAX) * cols));

    rockets.push({
      x: x0,
      y: Hw - 0.01,
      vx: (tx - x0) / T, // velocità orizzontale costante
      vy: (-2 * H) / T, // sale e rallenta fino all'apice dopo T secondi
      ay: (2 * H) / (T * T),
      t: 0, T,
    });
  }

  function launchEvent() {
    const n = Math.random() < SALVO_CHANCE ? rint(SALVO_MIN, SALVO_MAX) : 1;
    for (let i = 0; i < n; i++) launch();
  }

  function nextInterval() {
    const base = 1 / LAUNCHES_PER_SECOND;
    const r = Math.max(0, Math.min(1, LAUNCH_RANDOMNESS));
    return base * (1 - r) + r * -Math.log(1 - Math.random()) * base; // misto regolare/esponenziale
  }

  /* ── Aggiornamento ── */
  function update(dt) {
    if (LAUNCHES_PER_SECOND > 0) {
      launchTimer -= dt;
      while (launchTimer <= 0) { launchEvent(); launchTimer += nextInterval(); }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const oy = r.y, ox = r.x;
      r.t += dt;
      r.vy += r.ay * dt;
      r.x += (r.vx + WIND) * dt;
      r.y += r.vy * dt;

      // scia continua lungo il tratto percorso in questo fotogramma
      const dist = Math.hypot(r.x - ox, (r.y - oy) / ASPECT);
      const steps = Math.ceil(dist * TRAIL_DENSITY);
      for (let s = 0; s < steps; s++) {
        const u = (s + 1) / steps;
        addP(ox + (r.x - ox) * u, oy + (r.y - oy) * u, rnd(-2, 2), rnd(0, 3),
          rnd(TRAIL_LIFE_MIN, TRAIL_LIFE_MAX), TRAIL_ID, { drag: 1.5, grav: 0.5, chars: TRAIL_CHARS });
      }

      if (r.t >= r.T) { explode(r.x, r.y); rockets.splice(i, 1); }
    }

    let w = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy *= k;
      p.vy += GRAVITY * Hw * p.grav * dt;
      p.x += (p.vx + WIND) * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.trail > 0) {
        p.trailAcc += p.trail * dt;
        while (p.trailAcc >= 1) {
          p.trailAcc -= 1;
          addP(p.x, p.y, rnd(-1.5, 1.5), rnd(-1, 2), rnd(0.25, 0.55), p.color,
            { drag: 2, grav: 0.3, chars: TRAIL_CHARS });
        }
      }

      if (p.life <= 0) {
        if (p.crackle) {
          const n = rint(3, 5);
          for (let j = 0; j < n; j++) {
            const a = rnd(0, Math.PI * 2), v = rnd(4, 10);
            addP(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.25, 0.45), WHITE_ID,
              { drag: 3, grav: 0.4, chars: "*+." });
          }
        }
        continue;
      }
      if (p.y > Hw + 4 || p.x < -10 || p.x > cols + 10) continue;
      parts[w++] = p;
    }
    parts.length = w;
  }

  /* ── Disegno ── */
  function plot(ch, x, y, colorId, level) {
    const cx = Math.round(x), cy = Math.floor(y / ASPECT);
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) return;
    const k = cy * cols + cx;
    cch[k] = ch;
    ccol[k] = colorId * L + (level - 1);
  }

  function rocketChar(r) {
    const ax = Math.abs(r.vx), ay = Math.abs(r.vy);
    if (ay > 2.4 * ax) return "|";
    if (ax > 2.4 * ay) return "-";
    return r.vx > 0 === r.vy < 0 ? "/" : "\\";
  }

  function draw() {
    cch.fill(" ");
    ccol.fill(-1);

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const t = Math.max(0, p.life / p.max); // 1 = appena nata, 0 = spenta
      if (p.twinkle && Math.random() < p.twinkle) continue;
      const idx = Math.min(p.chars.length - 1, Math.floor((1 - t) * p.chars.length));
      const level = FADE_COLOR ? Math.max(1, Math.min(L, Math.ceil(Math.sqrt(t) * L))) : L;
      plot(p.chars[idx], p.x, p.y, p.color, level);
    }

    for (let i = 0; i < rockets.length; i++) {
      const r = rockets[i];
      plot(rocketChar(r), r.x, r.y, ROCKET_ID, L);
    }

    const out = [];
    for (let r = 0; r < rows; r++) {
      let line = "", c = 0;
      while (c < cols) {
        const ci = ccol[r * cols + c];
        if (ci < 0) { line += " "; c++; continue; }
        let j = c, s = "";
        while (j < cols && ccol[r * cols + j] === ci) { s += cch[r * cols + j]; j++; }
        line += '<span class="' + classPrefix + ci + '">' + s + "</span>";
        c = j;
      }
      out.push(line);
    }
    screen.innerHTML = out.join("\n");
  }

  /* ── Loop ── */
  function loop(now) {
    requestAnimationFrame(loop);
    if (now - lastDraw < frameInterval - 1) return;
    lastDraw = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
  }

  /* ── Avvio ── */
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(loop);
})();
