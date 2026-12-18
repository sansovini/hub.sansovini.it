/* =====================================================================
   mitosi-fasi.js - le 6 piccole animazioni ASCII dell'articolo "La mitosi"
   (una per fase). Genera i fotogrammi e li mette in window.BLOG_ANIM;
   a farli girare ci pensa blog.js (<pre class="anim" data-anim="nome">).

   Disegni:  o membrana   : involucro nucleare   ~ - cromatina srotolata
             = cromatina copiata   \/ /\ cromosoma duplicato (X)
             / \  cromatidi separati  * centrosoma  . fibre del fuso
   Solo caratteri ASCII.
   ===================================================================== */
(function () {
  'use strict';

  var W = 38, H = 11, CX = 19, CY = 5;
  var PAUSA = 4;   // fotogrammi di sosta sull'immagine finale, prima di ricominciare

  function lerp(a, b, t) { return a + (b - a) * t; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function hc(x, y) { return hash(Math.round(x) * 13 + Math.round(y) * 7 + 1); }
  function spazi(n) { return n > 0 ? new Array(n + 1).join(' ') : ''; }

  /* ---------- una "tela" di caratteri con qualche attrezzo di disegno ---------- */
  function tela() {
    var g = [], y;
    for (y = 0; y < H; y++) g.push(spazi(W).split(''));

    return {
      put: function (x, y, s) {
        x = Math.round(x); y = Math.round(y);
        for (var i = 0; i < s.length; i++) {
          var xx = x + i;
          if (xx >= 0 && xx < W && y >= 0 && y < H && s.charAt(i) !== ' ') g[y][xx] = s.charAt(i);
        }
      },
      // contorno ellittico; vis = quota di celle visibili (0..1); pinch = strozzatura al centro
      ell: function (cx, cy, rx, ry, ch, vis, pinch) {
        var n = 520, k, a, x, dy;
        for (k = 0; k < n; k++) {
          a = k / n * 2 * Math.PI;
          x = cx + rx * Math.cos(a);
          dy = ry * Math.sin(a);
          if (pinch) dy *= 1 - pinch * Math.exp(-Math.pow((x - CX) / 3.2, 2));
          if (vis !== undefined && vis < 1 && hc(x, cy + dy) >= vis) continue;
          this.put(x, cy + dy, ch);
        }
      },
      // linea punteggiata: un carattere ogni 'passo' celle, 'fase' la fa scorrere
      linea: function (x0, y0, x1, y1, ch, passo, fase, q) {
        var dx = x1 - x0, dy = (y1 - y0) * 2;
        var L = Math.max(Math.abs(dx), Math.abs(dy)) || 1, k;
        q = q === undefined ? 1 : q;
        for (k = 0; k <= L * q; k++) {
          if ((k + fase) % passo !== 0) continue;
          this.put(x0 + dx * k / L, y0 + (y1 - y0) * k / L, ch);
        }
      },
      X:  function (x, y) { this.put(x, y, '\\/'); this.put(x, y + 1, '/\\'); },  // cromosoma duplicato
      sx: function (x, y) { this.put(x, y, '/');   this.put(x, y + 1, '\\'); },   // cromatide verso sinistra  <
      dx: function (x, y) { this.put(x, y, '\\');  this.put(x, y + 1, '/'); },    // cromatide verso destra    >
      str: function (didascalia) {
        var righe = g.map(function (r) { return r.join(''); });
        var c = '> ' + didascalia;
        if (c.length > W) c = c.slice(0, W);
        righe.push(c + spazi(W - c.length));
        return righe.join('\n');
      }
    };
  }

  /* groviglio di cromatina dentro il nucleo (punti fissi) */
  var GROV = [];
  (function () {
    for (var dy = -2; dy <= 2; dy++) for (var dx = -6; dx <= 6; dx++) {
      if (Math.pow(dx / 6.6, 2) + Math.pow(dy / 2.5, 2) <= 1 && hash(dx * 5 + dy * 3 + 9) < 0.42) GROV.push([dx, dy]);
    }
  })();

  function serie(N, fps, disegna) {
    var fr = [], f, i;
    for (f = 0; f < N; f++) fr.push(disegna(f, f / (N - 1)));
    var fermo = fr.length - 1;
    for (i = 0; i < PAUSA; i++) fr.push(fr[fermo]);
    return { fps: fps, frames: fr, fermo: fermo };
  }

  var YM = [1, 3, 5, 7];   // righe alte dei 4 cromosomi (2 righe ciascuno)

  /* ------------------------------------------------------------ 1 */
  function interfase(f, p) {
    var t = tela();
    t.ell(CX, CY, lerp(15, 17, p), 5, 'o');
    t.ell(CX, CY, 8, 3.2, ':');
    var fase = f < 4 ? 0 : f < 8 ? 1 : 2;
    var q = fase === 1 ? (f - 4) / 3 : 2;
    GROV.forEach(function (c) {
      var ch = ((c[0] + c[1] + f) & 1) ? '~' : '-';
      if (fase === 1 && (c[0] + 6) / 12 <= q) ch = '=';
      if (fase === 2) ch = '=';
      t.put(CX + c[0], CY + c[1], ch);
    });
    t.put(CX + 11, CY - 1, fase === 0 ? '*' : '* *');
    return t.str(fase === 0 ? 'G1: la cellula cresce' :
                 fase === 1 ? 'S: il DNA viene copiato' : 'G2: ultimi controlli');
  }

  /* ------------------------------------------------------------ 2 */
  var CROM = [[-6, -2], [3, -2], [-4, 1], [1, 1]];
  function profase(f, p) {
    var t = tela();
    t.ell(CX, CY, 17, 5, 'o');
    var vis = 1 - ss(0.5, 1, p);
    if (vis > 0.02) t.ell(CX, CY, 8, 3.2, ':', vis);
    var densita = 1 - ss(0.1, 0.55, p);
    GROV.forEach(function (c) {
      if (hash(c[0] * 3 + c[1] * 11) < densita) t.put(CX + c[0], CY + c[1], '=');
    });
    CROM.forEach(function (c, i) {
      if (p > 0.3 + i * 0.08) t.X(CX + c[0], CY + c[1]);
    });
    var m = ss(0.25, 0.9, p);
    var px = lerp(3, 16, m), py = lerp(-4, 0, m);
    t.put(CX - px, CY + py, '*');
    t.put(CX + px, CY + py, '*');
    if (p > 0.55) {
      var q = ss(0.55, 1, p) * 0.7, ph = f % 3;
      [-2, 0, 2].forEach(function (dy) {
        t.linea(CX - px + 1, CY + py, CX - 1, CY + dy, '.', 3, ph, q);
        t.linea(CX + px - 1, CY + py, CX + 1, CY + dy, '.', 3, ph, q);
      });
    }
    return t.str(p < 0.3 ? 'la cromatina si addensa' :
                 p < 0.6 ? 'compaiono i cromosomi (X)' : 'si dissolve l\'involucro nucleare');
  }

  /* ------------------------------------------------------------ 3 */
  var JIT = [-5, 4, -3, 6];
  function metafase(f, p) {
    var t = tela();
    t.ell(CX, CY, 17, 5, 'o');
    var a = 1 - ss(0, 0.55, p);
    t.put(CX - 16, CY, '*');
    t.put(CX + 16, CY, '*');
    var ph = f % 3;
    YM.forEach(function (y, i) {
      var x = CX - 1 + Math.round(JIT[i] * a);
      t.linea(CX - 15, CY, x - 1, y + 0.5, '.', 3, ph);
      t.linea(CX + 15, CY, x + 2, y + 0.5, '.', 3, (3 - ph) % 3);
    });
    YM.forEach(function (y, i) {
      t.X(CX - 1 + Math.round(JIT[i] * a), y);
    });
    return t.str(p < 0.5 ? 'i cromosomi si allineano al centro' : 'tutti agganciati: via libera');
  }

  /* ------------------------------------------------------------ 4 */
  function anafase(f, p) {
    var t = tela();
    var rx = 15 + 3 * p;
    t.ell(CX, CY, rx, 5, 'o');
    var pole = rx - 1.5;
    t.put(CX - pole, CY, '*');
    t.put(CX + pole, CY, '*');
    var d = ss(0.1, 1, p) * (rx - 7);
    var ph = f % 3;
    YM.forEach(function (y0, i) {
      var y = y0 + (CY - 0.5 + (i - 1.5) * 1.5 - y0) * ss(0.3, 1, p);
      if (p < 0.15) {
        t.linea(CX - pole + 1, CY, CX - 2, y + 0.5, '.', 3, ph);
        t.linea(CX + pole - 1, CY, CX + 2, y + 0.5, '.', 3, (3 - ph) % 3);
        t.X(CX - 1, y0);
      } else {
        var xl = CX - 1 - d, xr = CX + d;
        t.linea(CX - pole + 1, CY, xl - 1, y + 0.5, '.', 3, ph);
        t.linea(CX + pole - 1, CY, xr + 2, y + 0.5, '.', 3, (3 - ph) % 3);
        t.sx(xl, y);
        t.dx(xr, y);
      }
    });
    return t.str(p < 0.5 ? 'i cromatidi fratelli si separano' : 'il fuso li trascina ai poli');
  }

  /* ------------------------------------------------------------ 5 */
  var CL = [[-2, -2], [0, -2], [2, -2], [-3, 0], [-1, 0], [1, 0], [3, 0], [-2, 2], [0, 2], [2, 2]];
  function telofase(f, p) {
    var t = tela();
    t.ell(CX, CY, 18, 5, 'o', 1, 0.28 * ss(0.3, 1, p));
    [-1, 1].forEach(function (s) {
      var gx = CX + s * 12;
      t.put(gx + s * 4, CY, '*');
      var vis = ss(0.3, 0.85, p);
      if (vis > 0.02) t.ell(gx, CY, 5.5, 3.2, ':', vis);
      if (p < 0.5) {
        for (var i = 0; i < 4; i++) {
          if (s < 0) t.sx(gx - 1, 2 + i * 2 - (i > 1 ? 0 : 0)); else t.dx(gx, 2 + i * 2);
        }
      }
      var rilassa = ss(0.35, 0.8, p);
      CL.forEach(function (c, i) {
        if (hash(i * 7 + (s + 2) * 3) < rilassa) t.put(gx + c[0], CY + c[1], '~');
      });
    });
    return t.str(p < 0.4 ? 'i cromosomi si rilassano' : 'si riformano i due nuclei');
  }

  /* ------------------------------------------------------------ 6 */
  function citocinesi(f, p) {
    var t = tela();
    var cxL, cxR;
    if (p < 0.78) {
      t.ell(CX, CY, 18, 5, 'o', 1, ss(0, 0.78, p) * 0.97);
      cxL = CX - 9; cxR = CX + 9;
    } else {
      var s = ss(0.78, 1, p) * 1.2;
      cxL = CX - 9.3 - s; cxR = CX + 9.3 + s;
      t.ell(cxL, CY, 8.3, 5, 'o');
      t.ell(cxR, CY, 8.3, 5, 'o');
    }
    [cxL, cxR].forEach(function (cx) {
      t.ell(cx, CY, 5, 2.6, ':');
      t.put(cx - 2, CY - 1, '~~~');
      t.put(cx - 1, CY, '~~~');
      t.put(cx - 2, CY + 1, '~~~');
    });
    return t.str(p < 0.78 ? 'l\'anello contrattile strozza' : 'due cellule figlie identiche');
  }

  window.BLOG_ANIM = {
    interfase:  serie(12, 4, interfase),
    profase:    serie(14, 4, profase),
    metafase:   serie(12, 5, metafase),
    anafase:    serie(12, 4, anafase),
    telofase:   serie(12, 4, telofase),
    citocinesi: serie(14, 4, citocinesi)
  };
})();
