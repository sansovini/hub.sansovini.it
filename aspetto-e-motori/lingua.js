/* lingua.js - da caricare nell'<head>, SENZA defer.
   Inglese di default; italiano se la lingua principale del browser e' l'italiano.
   La scelta fatta a mano (bottoni data-lingua) viene ricordata. */
(function () {
  var radice = document.documentElement, scelta = null;
  try { scelta = localStorage.getItem("lingua"); } catch (e) {}
  if (scelta !== "it" && scelta !== "en") {
    var browser = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    scelta = /^it\b/i.test(browser) ? "it" : "en";
  }
  radice.lang = scelta;

  var stile = document.createElement("style");
  stile.textContent =
    'html:not([lang="it"]) body [lang="it"]{display:none}' +
    'html[lang="it"] body [lang="en"]{display:none}';
  document.head.appendChild(stile);

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lingua]");
    if (!b) return;
    radice.lang = b.getAttribute("data-lingua");
    try { localStorage.setItem("lingua", radice.lang); } catch (err) {}
  });
})();
