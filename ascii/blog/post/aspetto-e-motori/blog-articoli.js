/* =====================================================================
   blog-articoli.js - ELENCO DEGLI ARTICOLI DEL BLOG
   E' l'unico file da toccare quando pubblichi un nuovo articolo:
   aggiungi una riga in "elenco" e il box "ALTRI ARTICOLI" si aggiorna
   da solo in TUTTE le pagine che caricano blog.js.

   Campi:
     id     identificatore breve; deve coincidere con BLOG_PAGINA.id
            della pagina (serve a non elencare l'articolo che stai leggendo)
     titolo titolo mostrato nell'elenco
     url    percorso della pagina, relativo alla cartella che CONTIENE
            "aspetto-e-motori/" (la radice del blog)
     data   AAAA-MM-GG
     tag    una parola, facoltativa
   ===================================================================== */
(function () {
  'use strict';

  var radice = new URL('../', document.currentScript.src).href;

  var elenco = [
    { id: 'mitosi', titolo: 'La mitosi', url: 'mitosi.html', data: '2026-11-08', tag: 'biologia' },
    { id: 'fotosintesi', titolo: 'La fotosintesi', url: 'fotosintesi.html', data: '2026-11-09', tag: 'biologia' }
    // , { id: 'meiosi', titolo: 'La meiosi', url: 'meiosi.html', data: '2026-11-15', tag: 'biologia' }
  ];

  window.BLOG_ARTICOLI = elenco.map(function (a) {
    a.href = new URL(a.url, radice).href;
    return a;
  });
})();
