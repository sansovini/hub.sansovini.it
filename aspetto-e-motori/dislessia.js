/* =====================================================================
   dislessia.js - simulazione della dislessia (typoglycemia)
   Adattato da "Dsxyliea" di GEON (geon.github.io, 2016-03-03)

   Come funziona: ogni tanto alcune parole (tra quelle visibili sullo
   schermo) cambiano per un attimo, con due lettere interne scambiate tra
   loro, poi tornano subito com'erano. Quante parole sono disturbate
   insieme dipende da quanto testo si vede: poche sulle pagine corte,
   di piu' su quelle lunghe. Il testo e' sempre ricalcolato a partire
   dall'originale, quindi non puo' degradarsi nel tempo.

   - parte sempre da solo (ON) a pagina caricata
   - con <a id="dislessia-toggle"> nella pagina, il click lo spegne e lo
     riaccende, esempio:
       [ <A HREF="#" ID="dislessia-toggle">DYSLEXIA: ON</A> ]
   ===================================================================== */
(function () {
  'use strict';

  // Parti della pagina da NON toccare
  var ESCLUDI = [
    '#costellazione', '#current-date', '#m-date', '#visitor-id', '#m-visitor',
    '.immagine-ascii-destra', '.immagine-ascii-sinistra',
    'pre.anim', 'ascii-art', '#box-anim', '.anim-wrap',
    '#frase', '#frase-ombra', '#frase-next', '#ingrandisci',
    '.btns', '.logo', '.cmd', '#dislessia-toggle',
    'script', 'style', 'noscript'
  ].join(',');

  // ---- Regolazioni -------------------------------------------------
  var RE_PAROLA = /\p{L}{4,}/gu;   // parole di almeno 4 lettere
  var QUOTA = 0.05;                // frazione delle parole visibili disturbate insieme (0.05 = 5%)
  var MIN_CONTEMPORANEE = 4;       // minimo di parole disturbate insieme (pagine corte)
  var MAX_CONTEMPORANEE = 40;      // massimo assoluto (pagine molto lunghe)
  var INTERVALLO = 70;             // ms tra un controllo e l'altro
  var P_NUOVA = 0.7;               // probabilita' di avviare ogni parola mancante a ogni controllo
  var DURATA_MIN = 150;            // ms minimi in cui la parola resta mescolata
  var DURATA_MAX = 400;            // ms massimi
  var RICONTROLLO = 6;             // ogni quanti controlli rileggere la pagina
  // ------------------------------------------------------------------

  function rnd(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  // Scambia due lettere interne ADIACENTI (prima e ultima restano ferme).
  // Se le due lettere sono uguali non cambia nulla e restituisce la parola.
  function rimescola(parola) {
    var c = Array.from(parola);
    var i = rnd(1, c.length - 3);
    if (c[i] === c[i + 1]) return parola;
    var t = c[i]; c[i] = c[i + 1]; c[i + 1] = t;
    return c.join('');
  }

  function trovaParole(testo) {
    var re = new RegExp(RE_PAROLA.source, 'gu');
    var out = [], m;
    while ((m = re.exec(testo)) !== null) out.push({ i: m.index, w: m[0] });
    return out;
  }

  // Nodi di testo "buoni" della pagina
  function raccogliNodi() {
    var nodi = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest(ESCLUDI)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) nodi.push(walker.currentNode);
    return nodi;
  }

  function visibile(n) {
    var p = n.parentElement;
    if (!p) return false;
    var r = p.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight &&
           r.right > 0 && r.left < window.innerWidth;
  }

  var stati = new WeakMap();   // nodo -> { orig: testo originale, ultimo: ultimo testo scritto da me }
  var attive = [];             // parole disturbate in questo momento
  var pool = [];               // nodi visibili con il numero di parole che contengono
  var totaleParole = 0;        // parole visibili in totale
  var limite = MIN_CONTEMPORANEE;
  var contatore = 0;
  var timer = null;

  // Testo originale del nodo. Se qualcun altro l'ha cambiato (es. blog.js),
  // il nuovo testo diventa l'originale e le mie modifiche su quel nodo decadono.
  function stato(n) {
    var s = stati.get(n);
    if (!s || n.nodeValue !== s.ultimo) {
      s = { orig: n.nodeValue, ultimo: n.nodeValue };
      stati.set(n, s);
      attive = attive.filter(function (g) { return g.nodo !== n; });
    }
    return s;
  }

  // Scrive nel nodo: testo originale + le sole parole attualmente disturbate
  function applica(n) {
    var s = stato(n);
    var t = s.orig;
    attive.forEach(function (g) {
      if (g.nodo === n) t = t.slice(0, g.inizio) + g.scr + t.slice(g.inizio + g.scr.length);
    });
    if (n.nodeValue !== t) n.nodeValue = t;
    s.ultimo = t;
  }

  // Rilegge la pagina: quali nodi si vedono, quante parole ci sono,
  // e di conseguenza quante parole disturbare insieme
  function aggiornaPool() {
    pool = [];
    totaleParole = 0;
    raccogliNodi().forEach(function (n) {
      if (!n.isConnected || !visibile(n)) return;
      var k = trovaParole(stato(n).orig).length;
      if (k) { pool.push({ nodo: n, k: k }); totaleParole += k; }
    });
    limite = Math.max(MIN_CONTEMPORANEE,
             Math.min(MAX_CONTEMPORANEE, Math.round(totaleParole * QUOTA)));
  }

  function nuova(ora) {
    if (!totaleParole) return;
    for (var tentativo = 0; tentativo < 12; tentativo++) {
      // scelgo un nodo con probabilita' proporzionale al numero di parole che contiene
      var r = rnd(0, totaleParole - 1), voce = null;
      for (var j = 0; j < pool.length; j++) {
        if (r < pool[j].k) { voce = pool[j]; break; }
        r -= pool[j].k;
      }
      if (!voce || !voce.nodo.isConnected) continue;
      var n = voce.nodo;
      var s = stato(n);
      var parole = trovaParole(s.orig);
      if (!parole.length) continue;
      var p = parole[rnd(0, parole.length - 1)];
      var occupata = attive.some(function (g) { return g.nodo === n && g.inizio === p.i; });
      if (occupata) continue;
      var scr = rimescola(p.w);
      if (scr === p.w) continue;
      attive.push({ nodo: n, inizio: p.i, scr: scr, scade: ora + rnd(DURATA_MIN, DURATA_MAX) });
      applica(n);
      return;
    }
  }

  function giro() {
    var ora = performance.now();

    // 1. le parole scadute tornano com'erano
    var scadute = attive.filter(function (g) { return g.scade <= ora; });
    if (scadute.length) {
      attive = attive.filter(function (g) { return g.scade > ora; });
      scadute.forEach(function (g) { applica(g.nodo); });
    }

    if (document.hidden) return;

    // 2. ogni tanto rileggo la pagina (blog.js costruisce contenuti dopo il caricamento,
    //    e chi scorre cambia le parole visibili)
    if (contatore++ % RICONTROLLO === 0) aggiornaPool();

    // 3. porto il numero di parole disturbate verso il limite, senza scatti
    //    (a regime ne resta disturbato circa il 70-75% del limite)
    var mancanti = Math.min(limite - attive.length, Math.ceil(limite / 3));
    for (var i = 0; i < mancanti; i++) {
      if (Math.random() < P_NUOVA) nuova(ora);
    }
  }

  function avvia() {
    if (timer) return;
    contatore = 0;
    timer = setInterval(giro, INTERVALLO);
  }

  function ferma() {
    clearInterval(timer);
    timer = null;
    var vecchie = attive;
    attive = [];
    vecchie.forEach(function (g) { applica(g.nodo); });
  }

  function etichetta(acceso) {
    var b = document.getElementById('dislessia-toggle');
    if (b) b.textContent = acceso ? 'DYSLEXIA: ON' : 'DYSLEXIA: OFF';
  }

  // Parte sempre da solo a pagina caricata (ON di default)
  function partenza() { avvia(); etichetta(true); }
  if (document.readyState === 'complete') partenza();
  else window.addEventListener('load', partenza);

  // Il click sull'interruttore lo spegne e lo riaccende
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#dislessia-toggle')) return;
    e.preventDefault();
    if (timer) { ferma(); etichetta(false); }
    else       { avvia(); etichetta(true); }
  });
})();
