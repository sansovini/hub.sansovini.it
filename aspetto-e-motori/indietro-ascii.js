/* indietro.js - tasto "BACK" in stile ASCII, indipendente.
   Uso: <script src="https://hub.sansovini.it/aspetto-e-motori/indietro.js"></script> */
(function () {
  // Dove andare se non c'è una pagina precedente (link aperto in una nuova scheda)
  var PAGINA_DI_RISERVA = "https://hub.sansovini.it/";

  function crea() {
    if (document.getElementById("tasto-indietro")) return;

    // Colore preso dalla pagina, così il tasto si adatta al suo stile
    var stile = getComputedStyle(document.body);
    var testo = stile.color;
    var sfondo = stile.backgroundColor;
    if (sfondo === "transparent" || sfondo === "rgba(0, 0, 0, 0)") sfondo = "#000";

    var css = document.createElement("style");
    css.textContent =
      "#tasto-indietro{position:fixed;top:8px;left:8px;z-index:998;margin:0;" +
      "display:block;white-space:pre;font:bold 13px/1.2 'Courier New',monospace;" +
      "text-align:left;text-decoration:none;cursor:pointer;" +
      "color:" + testo + ";background:" + sfondo + ";}" +
      "#tasto-indietro:hover,#tasto-indietro:focus-visible{" +
      "color:" + sfondo + ";background:" + testo + ";text-shadow:none;outline:none;}" +
      /* Schermi stretti: il tasto sta sopra il contenuto, senza coprirlo */
      "@media (max-width:850px){#tasto-indietro{position:relative;top:0;left:0;" +
      "width:max-content;margin:8px 0 0 8px;}}";
    document.head.appendChild(css);

    var tasto = document.createElement("a");
    tasto.id = "tasto-indietro";
    tasto.href = PAGINA_DI_RISERVA;
    tasto.setAttribute("aria-label", "Back to the previous page");
    tasto.textContent =
      "+---------+\n" +
      "| << BACK |\n" +
      "+---------+";

    tasto.addEventListener("click", function (e) {
      // Ctrl/Cmd/Shift + clic: lascia il comportamento normale del browser
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (window.history.length > 1) {
        e.preventDefault();
        window.history.back();
      }
    });

    document.body.insertBefore(tasto, document.body.firstChild);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", crea);
  } else {
    crea();
  }
})();
