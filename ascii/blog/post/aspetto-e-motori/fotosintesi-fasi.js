/* =====================================================================
   fotosintesi-fasi.js - le 5 piccole animazioni ASCII dell'articolo
   "La fotosintesi" (una per sezione). Richiede blog-tela.js.
   Genera i fotogrammi in window.BLOG_ANIM; li fa girare blog.js
   (<pre class="anim" data-anim="nome">).

   Disegni:  =  epidermide (la "pelle" della foglia)   O  cellula di guardia
             o  cloroplasto / bolla                    *  fotone, G3P, glucosio
             e- elettrone   H+ protone   CO2 / O2 / H2O
   ===================================================================== */
(function () {
  'use strict';

  var T = window.BLOG_TELA;
  var W = 38, H = 11;
  var lerp = T.lerp, ss = T.ss, fract = T.fract, hash = T.hash;

  /* ---------------------------------------------------------- 1 stomi */
  function stomi(f, p) {
    var t = T.crea(W, H);
    // luce dall'alto
    for (var k = 0; k < 8; k++) t.put(3 + k * 4 + (f & 1), 0, 'v');
    // epidermide superiore e cloroplasti
    t.put(1, 1, T.rip('=', 36));
    for (var y = 2; y <= 8; y++) for (var x = 2; x <= 35; x++) if (hash(x * 7 + y * 13) < 0.08) t.put(x, y, 'o');
    // epidermide inferiore con lo stoma al centro
    var aperto = ss(0, 0.2, p) - ss(0.85, 1, p);
    var h = 2.5 * aperto;
    for (var xx = 1; xx <= 36; xx++) if (h < 0.4 || Math.abs(xx - 19) > h + 0.5) t.put(xx, 9, '=');
    var gx = Math.round(h) + 1;
    t.put(19 - gx, 9, 'O'); t.put(19 + gx, 9, 'O');
    // particelle (solo con lo stoma aperto)
    if (aperto > 0.8) {
      var q0 = (p - 0.25) / 0.6;
      [0, 1].forEach(function (i) {
        var q = fract(q0 * 1.3 + i * 0.5);
        var sx = i ? 30 : 8, ex = i ? 25 : 12;
        var x1, y1;
        if (q < 0.4) { var u = q / 0.4; x1 = lerp(sx, 19, u); y1 = lerp(10, 9.5, u); }
        else { var v = (q - 0.4) / 0.6; x1 = lerp(19, ex, v); y1 = lerp(9.5, 4, v); }
        t.put(x1 - 1, y1, 'CO2');
        var r = fract(q0 * 1.3 + i * 0.5 + 0.25);
        var sx2 = i ? 13 : 24, ex2 = i ? 6 : 33;
        var x2, y2;
        if (r < 0.6) { var a = r / 0.6; x2 = lerp(sx2, 19, a); y2 = lerp(4, 9.5, a); }
        else { var b = (r - 0.6) / 0.4; x2 = lerp(19, ex2, b); y2 = lerp(9.5, 10, b); }
        t.put(x2, y2, 'O2');
      });
    }
    return t.str(p < 0.2 ? 'gli stomi si aprono' : p < 0.85 ? 'CO2 entra, O2 esce' : 'di notte si richiudono');
  }

  /* ---------------------------------------------------------- 2 luce */
  function luce(f, p) {
    var t = T.crea(W, H);
    t.put(1, 0, '\\|/'); t.put(1, 1, (f & 1) ? '-@-' : '-O-'); t.put(1, 2, '/|\\');
    t.put(14, 5, '[clorofilla]');
    // fotone in arrivo
    if (p < 0.35) {
      var q = p / 0.35;
      t.put(lerp(6, 12, q), lerp(1, 5, q), '*');
      t.put(lerp(6, 12, Math.max(0, q - 0.2)), lerp(1, 5, Math.max(0, q - 0.2)), '.');
    }
    // lampo di assorbimento
    if (p >= 0.35 && p < 0.6 && (f & 1)) { t.put(13, 4, '*'); t.put(26, 4, '*'); t.put(13, 6, '*'); t.put(26, 6, '*'); }
    // livelli di energia ed elettrone
    t.put(28, 3, '--------'); t.put(28, 4, 'eccitato');
    t.put(28, 8, '--------'); t.put(28, 9, 'riposo');
    if (p < 0.75) t.put(31, lerp(7, 2, ss(0.35, 0.6, p)), 'e-');
    else t.put(31, 2, 'e-->');
    return t.str(p < 0.35 ? 'arriva un fotone di luce' :
                 p < 0.6 ? 'la clorofilla lo assorbe' : 'l\'elettrone passa a un livello alto');
  }

  /* ---------------------------------------------------------- 3 fase luminosa */
  function luminosa(f, p) {
    var t = T.crea(W, H);
    if (p < 0.5) { t.put(2, 5, 'H2O'); }
    if (p > 0.12 && p < 0.35) t.put(6, 5, (f & 1) ? '~*~' : '*~*');
    // ossigeno che sale
    if (p > 0.3) t.put(9, lerp(5, 0, ss(0.3, 0.85, p)), 'O2');
    // elettroni e protoni verso la catena
    [0, 0.12].forEach(function (d) {
      var s = ss(0.35 + d, 0.8, p);
      if (p > 0.35 + d && s < 1) { t.put(lerp(9, 27, s), 4, 'e-'); t.put(lerp(9, 27, s), 6, 'H+'); }
    });
    // ATP e NADPH
    t.put(29, 3, p > 0.75 ? '[ATP]' : '[   ]');
    t.put(29, 7, p > 0.75 ? '[NADPH]' : '[     ]');
    return t.str(p < 0.3 ? 'la luce spezza l\'acqua' :
                 p < 0.75 ? 'e- e H+ corrono lungo la catena' : 'nascono ATP e NADPH');
  }

  /* ---------------------------------------------------------- 4 calvin */
  function calvin(f, p) {
    var t = T.crea(W, H);
    t.ell(19, 5, 9, 3.6, ':');
    t.put(16, 5, 'CALVIN');
    // ingressi
    t.put(30, 4, '<-ATP'); t.put(30, 6, '<-NADPH');
    t.put(1, 0, 'CO2 in');
    if (p < 0.35) { var q = ss(0, 0.35, p); t.put(lerp(1, 11, q), lerp(1, 3, q), 'CO2'); }
    // marcatore che gira nel ciclo
    for (var k = 0; k < 4; k++) {
      var a = -Math.PI / 2 + 2 * Math.PI * (p * 1.5 - k * 0.04);
      t.put(19 + 9 * Math.cos(a), 5 + 3.6 * Math.sin(a), k ? 'o' : '@');
    }
    // uscita dello zucchero
    if (p > 0.55) {
      var s = ss(0.55, 0.95, p);
      t.put(lerp(24, 31, s), lerp(8, 9, s), 'G3P');
      if (s > 0.5) t.put(25, 10, '(zucchero)');
    }
    return t.str(p < 0.35 ? 'la CO2 entra nel ciclo' :
                 p < 0.6 ? 'ATP e NADPH danno l\'energia' : 'esce lo zucchero (G3P)');
  }

  /* ---------------------------------------------------------- 5 risultato */
  function risultato(f, p) {
    var t = T.crea(W, H);
    t.ell(19, 2, 10, 2, 'o');
    t.put(16, 2, 'FOGLIA');
    // fusto
    for (var y = 5; y <= 7; y++) { t.put(17, y, '|'); t.put(19, y, ':'); t.put(21, y, '|'); }
    t.put(0, 8, T.rip('~', 38));
    t.put(16, 9, '\\ | /'); t.put(15, 10, '/  |  \\');
    // acqua su, zuccheri giu'
    for (var k = 0; k < 3; k++) {
      t.put(18, lerp(9, 4, fract(p * 1.6 + k / 3)), '.');
      t.put(20, lerp(4, 9, fract(p * 1.6 + k / 3 + 0.17)), '*');
    }
    // CO2 in ingresso e O2 in uscita
    var c = fract(p * 1.2);
    t.put(lerp(0, 7, c), lerp(0, 2, c), 'CO2');
    [0, 0.5].forEach(function (d) {
      var o = fract(p * 1.2 + d);
      t.put(lerp(28, 36, o), lerp(2, 0, o), 'O2');
    });
    return t.str('glucosio alla pianta, O2 nell\'aria');
  }

  window.BLOG_ANIM = {
    stomi:     T.serie(18, 5, stomi),
    luce:      T.serie(14, 4, luce),
    luminosa:  T.serie(16, 5, luminosa),
    calvin:    T.serie(16, 5, calvin),
    risultato: T.serie(16, 5, risultato)
  };
})();
