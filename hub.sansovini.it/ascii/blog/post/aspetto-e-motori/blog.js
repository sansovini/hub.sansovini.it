/* =====================================================================
   blog.js - motore del SANSOVINI ASCII BLOG (uguale per ogni pagina)

   Cosa fa:
   1. disegna le cornici ASCII  (ogni elemento con class="abox")
        data-titolo="TESTO"   riga-titolo dentro la cornice
        data-car="="          carattere del bordo (default "-")
        data-stretto          niente spazio sopra/sotto il contenuto
        data-senza-margini    niente spazio ai lati
   2. disegna le righe-titolo   (class="rigo")  ==[ TITOLO ]=========
   3. riempie la colonna destra: ALTRI ARTICOLI (da blog-articoli.js),
      frasi dell'articolo (da BLOG_PAGINA.frasi), BOTTONI (da blog-bottoni.js)
   4. fa girare le piccole animazioni ASCII (<pre class="anim" data-anim="nome">,
      fotogrammi in window.BLOG_ANIM)
   5. legge la fase mostrata dall'animazione <ascii-art> e illumina la
      sezione corrispondente (<section class="fase" data-fase="N">)

   Configurazione della pagina (prima di blog.js):
     window.BLOG_PAGINA = { id: 'mitosi', frasi: ['...', '...'] };
   ===================================================================== */
(function () {
  'use strict';

  var D = document, W = window;
  var PAG = W.BLOG_PAGINA || {};
  var riduci = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var chW = 8;      // larghezza di un carattere in px (misurata)
  var LH = 20;      // altezza riga in px (letta da --lh)
  var boxes = [];   // tutte le cornici
  var rigo = [];    // tutte le righe-titolo
  var faseAttiva = 0;

  /* ---------------------------------------------------------------
     misure
     --------------------------------------------------------------- */
  function misura() {
    var p = D.createElement('span');
    p.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;' +
      'width:100ch;height:1px;left:0;top:0;pointer-events:none';
    D.body.appendChild(p);
    var w = p.getBoundingClientRect().width / 100;
    D.body.removeChild(p);
    chW = w > 1 ? w : 8;
    var lh = parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--lh'));
    LH = lh > 0 ? lh : 20;
  }

  function utile(el) {
    var cs = getComputedStyle(el);
    return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  }

  function rep(c, n) { return n > 0 ? new Array(n + 1).join(c) : ''; }

  function el(tag, cls) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  /* ---------------------------------------------------------------
     cornici ASCII
     --------------------------------------------------------------- */
  function costruisci(b) {
    var titolo = b.getAttribute('data-titolo');
    var car = b.getAttribute('data-car') || '-';

    var figli = Array.prototype.slice.call(b.childNodes);

    var top = el('div', 'ab-lin ab-top'); top.setAttribute('aria-hidden', 'true');
    var h2 = null, h3 = null;
    if (titolo) {
      h2 = el('div', 'ab-lin ab-tit');
      h2.setAttribute('role', 'heading');
      h2.setAttribute('aria-level', '2');
      h2.setAttribute('aria-label', titolo);
      h3 = el('div', 'ab-lin ab-top'); h3.setAttribute('aria-hidden', 'true');
    }
    var mid = el('div', 'ab-mid');
    var L = el('div', 'ab-lat'), R = el('div', 'ab-lat');
    L.setAttribute('aria-hidden', 'true'); R.setAttribute('aria-hidden', 'true');
    L.appendChild(el('span')); R.appendChild(el('span'));
    var body = el('div', 'ab-body');
    var bot = el('div', 'ab-lin ab-bot'); bot.setAttribute('aria-hidden', 'true');

    figli.forEach(function (n) { body.appendChild(n); });
    mid.appendChild(L); mid.appendChild(body); mid.appendChild(R);

    b.appendChild(top);
    if (titolo) { b.appendChild(h2); b.appendChild(h3); }
    b.appendChild(mid);
    b.appendChild(bot);

    b._o = {
      top: top, h2: h2, h3: h3, bot: bot, mid: mid, body: body,
      L: L.firstChild, R: R.firstChild,
      titolo: titolo, car: car, n: 0, k: 0
    };
    boxes.push(b);
  }

  function adatta(b) {
    var o = b._o, p = b.parentElement;
    var n = Math.floor(utile(p) / chW + 0.02);
    if (n < 6) n = 6;

    if (o.n !== n) {
      o.n = n;
      b.style.width = 'calc(' + n + ' * 1ch)';
      var sopra = o.titolo ? '=' : o.car;
      o.top.textContent = '+' + rep(sopra, n - 2) + '+';
      o.bot.textContent = '+' + rep(o.car, n - 2) + '+';
      if (o.titolo) {
        o.h3.textContent = '+' + rep('=', n - 2) + '+';
        var t = o.titolo.slice(0, n - 4);
        var vuoto = n - 4 - t.length;
        o.h2.textContent = '';
        var s1 = el('span'); s1.textContent = '| ';
        var s2 = el('span', 't'); s2.textContent = t;
        var s3 = el('span'); s3.textContent = rep(' ', vuoto) + ' |';
        o.h2.appendChild(s1); o.h2.appendChild(s2); o.h2.appendChild(s3);
      }
    }

    // bordi laterali: una "|" per ogni riga di contenuto
    var h = o.mid.getBoundingClientRect().height;
    var k = Math.ceil(h / LH) + 1;
    if (o.k !== k) {
      o.k = k;
      var lati = rep('|\n', k);
      o.L.textContent = lati;
      o.R.textContent = lati;
    }
  }

  /* ---------------------------------------------------------------
     righe-titolo  ==[ TITOLO ]=======[ IN SCENA ]==
     --------------------------------------------------------------- */
  function adattaRigo(r) {
    var n = Math.floor(utile(r) / chW + 0.02);
    var attiva = !!r.closest('.fase.attiva');
    var chiave = n + '|' + attiva;
    if (r._k === chiave) return;
    r._k = chiave;

    var car = r.getAttribute('data-car') || '=';
    var sx = rep(car, 2) + '[ ' + r._t + ' ]';
    var dx = attiva ? '[ IN SCENA ]' + rep(car, 2) : '';
    if (sx.length + dx.length > n) dx = '';
    if (sx.length > n) sx = sx.slice(0, n);
    var riempi = Math.max(0, n - sx.length - dx.length);

    r.textContent = '';
    var a = el('span', 'rt'); a.textContent = sx;
    var f = el('span', 'rf'); f.textContent = rep(car, riempi);
    var s = el('span', 'rs'); s.textContent = dx;
    r.appendChild(a); r.appendChild(f); r.appendChild(s);
  }

  /* ---------------------------------------------------------------
     animazione <ascii-art>: dimensione che riempie il box
     (il pezzo e' largo 96 colonne, ~0.6 em ciascuna)
     --------------------------------------------------------------- */
  function adattaAnimazione() {
    var w = D.querySelector('.anim-wrap');
    if (!w) return;
    var fs = w.clientWidth / 58.6;
    if (fs > 0) w.style.setProperty('--anim-fs', fs.toFixed(2) + 'px');
  }

  var raf = 0;
  function tutti() {
    boxes.forEach(adatta);
    rigo.forEach(adattaRigo);
    adattaAnimazione();
  }
  function pianifica() {
    if (raf) return;
    raf = W.requestAnimationFrame(function () { raf = 0; tutti(); });
  }

  /* ---------------------------------------------------------------
     colonna destra
     --------------------------------------------------------------- */
  function riempiAltriArticoli() {
    var box = D.getElementById('altri-articoli');
    if (!box) return;
    var lista = (W.BLOG_ARTICOLI || []).filter(function (a) { return a.id !== PAG.id; });
    lista.sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : 0; });
    box.textContent = '';
    if (!lista.length) {
      var v = el('p', 'vuoto');
      v.textContent = '-- nessun altro articolo, per ora --';
      box.appendChild(v);
      return;
    }
    var ul = el('ul', 'elenco');
    lista.forEach(function (a, i) {
      var li = el('li');
      var n = el('span', 'n'); n.textContent = '[' + (i < 9 ? '0' : '') + (i + 1) + '] ';
      var lk = el('a'); lk.href = a.href; lk.textContent = a.titolo;
      li.appendChild(n); li.appendChild(lk);
      var meta = [a.data, a.tag].filter(Boolean).join(' | ');
      if (meta) {
        var m = el('span', 'md'); m.textContent = meta;
        li.appendChild(m);
      }
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }

  function riempiBottoni() {
    var b = D.querySelector('.btns');
    if (b && W.BLOG_BOTTONI_HTML) b.innerHTML = W.BLOG_BOTTONI_HTML;
  }

  function avviaFrasi() {
    var box = D.getElementById('frase');
    var ombra = D.getElementById('frase-ombra');
    var arr = PAG.frasi || [];
    if (!box || !arr.length) return;

    var piu = arr.reduce(function (m, s) { return s.length > m.length ? s : m; }, '');
    if (ombra) ombra.textContent = '> ' + piu + '_';

    var i = -1, tm = 0, giro = 0;
    function mostra() {
      i = (i + 1) % arr.length;
      var t = '> ' + arr[i];
      clearInterval(tm);
      if (riduci) { box.textContent = t; return; }
      var k = 0;
      tm = setInterval(function () {
        k++;
        box.textContent = t.slice(0, k) + (k < t.length ? '_' : '');
        if (k >= t.length) clearInterval(tm);
      }, 24);
    }
    function riavvia() {
      clearInterval(giro);
      if (!riduci) giro = setInterval(mostra, 9000);
    }
    mostra(); riavvia();

    var next = D.getElementById('frase-next');
    if (next) next.addEventListener('click', function (e) {
      e.preventDefault(); mostra(); riavvia();
    });
  }

  function avviaIngrandisci() {
    var bt = D.getElementById('ingrandisci');
    if (!bt) return;
    bt.addEventListener('click', function (e) {
      e.preventDefault();
      var on = D.body.classList.toggle('cinema');
      bt.textContent = on ? '[ - RIDUCI ]' : '[ + INGRANDISCI ]';
      pianifica();
    });
  }

  /* ---------------------------------------------------------------
     piccole animazioni ASCII (window.BLOG_ANIM)
     --------------------------------------------------------------- */
  function avviaAnim(pre) {
    var def = (W.BLOG_ANIM || {})[pre.getAttribute('data-anim')];
    if (!def || !def.frames || !def.frames.length) return;
    var fr = def.frames;
    var righe = fr[0].split('\n').length;
    pre.style.height = (Math.ceil(righe * 0.8) * LH) + 'px';
    pre.textContent = fr[def.fermo != null ? def.fermo : fr.length - 1];
    if (riduci) return;

    var i = 0, timer = 0;
    function passo() { i = (i + 1) % fr.length; pre.textContent = fr[i]; }
    if (!('IntersectionObserver' in W)) { timer = setInterval(passo, 1000 / def.fps); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (!timer) timer = setInterval(passo, 1000 / (def.fps || 4));
        } else {
          clearInterval(timer); timer = 0;
        }
      });
    });
    io.observe(pre);
  }

  /* ---------------------------------------------------------------
     fase corrente letta dall'animazione <ascii-art>
     --------------------------------------------------------------- */
  var NOMI = ['INTERPHASE', 'PROPHASE', 'METAPHASE', 'ANAPHASE', 'TELOPHASE', 'CYTOKINESIS'];

  function leggiFase() {
    var a = D.querySelector('ascii-art');
    if (!a || !a.shadowRoot) return;
    var pre = a.shadowRoot.querySelector('pre');
    if (!pre) return;
    var testo = pre.textContent || '';
    var righe = testo.split('\n');
    var alto = righe[0] + '\n' + (righe[1] || '');
    var n = 0, m = /stage\W*(\d)\s*\/\s*\d/i.exec(alto) || /stage\W*(\d)\s*\/\s*\d/i.exec(testo);
    if (m) n = parseInt(m[1], 10);
    if (!n) {
      for (var i = 0; i < NOMI.length; i++) if (alto.indexOf(NOMI[i]) > -1) { n = i + 1; break; }
    }
    if (n && n !== faseAttiva) impostaFase(n);
  }

  function impostaFase(n) {
    faseAttiva = n;
    Array.prototype.forEach.call(D.querySelectorAll('.fase'), function (s) {
      s.classList.toggle('attiva', parseInt(s.getAttribute('data-fase'), 10) === n);
    });
    Array.prototype.forEach.call(D.querySelectorAll('.sommario a[data-fase]'), function (l) {
      l.classList.toggle('on', parseInt(l.getAttribute('data-fase'), 10) === n);
    });
    rigo.forEach(function (r) { r._k = null; });
    pianifica();
    D.dispatchEvent(new CustomEvent('blog:fase', { detail: n }));
  }

  /* ---------------------------------------------------------------
     avvio
     --------------------------------------------------------------- */
  function avvia() {
    misura();

    riempiAltriArticoli();
    riempiBottoni();

    Array.prototype.forEach.call(D.querySelectorAll('.rigo'), function (r) {
      r._t = r.getAttribute('data-testo') || r.textContent.trim();
      r.setAttribute('aria-label', r._t);
      rigo.push(r);
    });

    Array.prototype.slice.call(D.querySelectorAll('.abox')).forEach(costruisci);

    var ro = null;
    if ('ResizeObserver' in W) {
      ro = new ResizeObserver(pianifica);
      boxes.forEach(function (b) { ro.observe(b.parentElement); ro.observe(b._o.body); });
      rigo.forEach(function (r) { ro.observe(r.parentElement); });
    }
    W.addEventListener('resize', function () { misura(); pianifica(); });

    tutti();
    tutti();   // seconda passata: le cornici annidate vedono la larghezza gia' definitiva

    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { misura(); tutti(); });
    W.addEventListener('load', function () { misura(); tutti(); });

    avviaFrasi();
    avviaIngrandisci();
    Array.prototype.forEach.call(D.querySelectorAll('pre.anim[data-anim]'), avviaAnim);

    setInterval(leggiFase, 250);
    leggiFase();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', avvia);
  else avvia();
})();
