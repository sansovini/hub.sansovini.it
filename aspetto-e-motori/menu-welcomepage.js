/* menu-welcomepage.js
   Menu centralizzato di Suroky's HUB.
   Modifica solo la lista VOCI qui sotto: tutte le pagine si aggiornano da sole.

   Uso nelle pagine (2 righe):
     <nav class="win" data-menu></nav>
     <script src="https://hub.sansovini.it/aspetto-e-motori/menu-welcomepage.js" defer></script>
*/
(function () {
  "use strict";

  var BASE = "https://hub.sansovini.it";
  var TITOLO = "menu";

  // ---- MODIFICA QUI IL MENU ----------------------------------------
  // testo: etichetta mostrata | url: destinazione | nuovaScheda: true per aprire in un'altra scheda (facoltativo)
  var VOCI = [
    { testo: "ASCII",  url: BASE + "/ascii/" },
    { testo: "MUSEUM", url: BASE + "/media/" },
    { testo: "VHS",    url: BASE + "/mondi/vhs" },
    { testo: "ARMORY", url: BASE + "/mondi/medico-della-peste" },
    { testo: "BLOG",   url: BASE + "/mondi/blog" }
  ];
  // -------------------------------------------------------------------

  function percorso(url) {
    try {
      return new URL(url, location.href).pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
    } catch (e) {
      return url;
    }
  }

  function costruisci() {
    var contenitori = document.querySelectorAll("[data-menu]");
    if (!contenitori.length) return;
    var qui = percorso(location.href);

    contenitori.forEach(function (box) {
      var titolo = document.createElement("h2");
      titolo.textContent = TITOLO;

      var ul = document.createElement("ul");
      ul.className = "menu";

      VOCI.forEach(function (voce) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = voce.url;
        a.textContent = voce.testo;
        if (voce.nuovaScheda) {
          a.target = "_blank";
          a.rel = "noopener";
        }
        if (percorso(voce.url) === qui) a.setAttribute("aria-current", "page");
        li.appendChild(a);
        ul.appendChild(li);
      });

      box.textContent = "";
      box.appendChild(titolo);
      box.appendChild(ul);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", costruisci);
  } else {
    costruisci();
  }
})();
