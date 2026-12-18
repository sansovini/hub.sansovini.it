/* =====================================================================
   blog-tela.js - attrezzi COMUNI per disegnare le piccole animazioni ASCII
   dei post (una "tela" di caratteri + qualche funzione di disegno).
   Lo usano i file <articolo>-fasi.js, es. fotosintesi-fasi.js.

     var T = window.BLOG_TELA;
     var t = T.crea(38, 11);          // tela larga 38, alta 11
     t.put(x, y, 'testo');            // scrive (gli spazi non cancellano)
     t.ell(cx, cy, rx, ry, 'o');      // contorno ellittico
     t.linea(x0, y0, x1, y1, '.', 3, fase);   // linea punteggiata
     t.str('didascalia');             // -> stringa del fotogramma
     T.serie(N, fps, function (f, p) { ... return t.str('...'); });
   Solo caratteri ASCII.
   ===================================================================== */
(function () {
  'use strict';

  function lerp(a, b, t) { return a + (b - a) * t; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function fract(x) { return x - Math.floor(x); }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function hc(x, y) { return hash(Math.round(x) * 13 + Math.round(y) * 7 + 1); }
  function spazi(n) { return n > 0 ? new Array(n + 1).join(' ') : ''; }
  function rip(c, n) { return n > 0 ? new Array(n + 1).join(c) : ''; }

  function crea(W, H) {
    var g = [], y;
    for (y = 0; y < H; y++) g.push(spazi(W).split(''));

    var o = {
      W: W, H: H,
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
          if (pinch) dy *= 1 - pinch * Math.exp(-Math.pow((x - cx) / 3.2, 2));
          if (vis !== undefined && vis < 1 && hc(x, cy + dy) >= vis) continue;
          this.put(x, cy + dy, ch);
        }
      },
      // linea punteggiata: un carattere ogni 'passo' celle, 'fase' la fa scorrere, q = frazione tracciata
      linea: function (x0, y0, x1, y1, ch, passo, fase, q) {
        var dx = x1 - x0, dy = (y1 - y0) * 2;
        var L = Math.max(Math.abs(dx), Math.abs(dy)) || 1, k;
        q = q === undefined ? 1 : q;
        for (k = 0; k <= L * q; k++) {
          if ((k + fase) % passo !== 0) continue;
          this.put(x0 + dx * k / L, y0 + (y1 - y0) * k / L, ch);
        }
      },
      str: function (didascalia) {
        var righe = g.map(function (r) { return r.join(''); });
        var c = '> ' + didascalia;
        if (c.length > W) c = c.slice(0, W);
        righe.push(c + spazi(W - c.length));
        return righe.join('\n');
      }
    };
    return o;
  }

  // N fotogrammi + 'pausa' fotogrammi di sosta sull'ultimo
  function serie(N, fps, disegna, pausa) {
    var fr = [], f, i;
    for (f = 0; f < N; f++) fr.push(disegna(f, f / (N - 1)));
    var fermo = fr.length - 1;
    for (i = 0; i < (pausa == null ? 4 : pausa); i++) fr.push(fr[fermo]);
    return { fps: fps, frames: fr, fermo: fermo };
  }

  window.BLOG_TELA = {
    crea: crea, serie: serie,
    lerp: lerp, cl: cl, ss: ss, fract: fract, hash: hash, hc: hc, spazi: spazi, rip: rip
  };
})();
