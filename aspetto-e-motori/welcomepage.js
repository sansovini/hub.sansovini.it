(function () {
  var pista = document.getElementById("pista");
  if (!pista || !pista.firstElementChild) return;
  var base = pista.firstElementChild;

  function costruisci() {
    while (pista.children.length > 1) pista.removeChild(pista.lastChild);
    pista.classList.remove("vai");
    var w = base.getBoundingClientRect().width;
    if (!w) return;
    var copie = Math.ceil(window.innerWidth / w);
    for (var i = 0; i < copie; i++) {
      var c = base.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      pista.appendChild(c);
    }
    pista.style.setProperty("--giro-blinkie", w + "px");
    pista.style.setProperty("--durata", (w / 45).toFixed(1) + "s");   /* ~45 px al secondo */
    pista.classList.add("vai");
  }

  if (document.readyState === "complete") costruisci();
  else window.addEventListener("load", costruisci);
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(costruisci, 200); });
})();
