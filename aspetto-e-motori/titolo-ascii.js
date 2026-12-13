/* titolo-ascii.js
   Carica il titolo ASCII da un file di testo e lo inserisce nell'<h1>.
   Se è più largo dello spazio disponibile, riduce il font finché ci sta.
   Uso:  <h1 class="ascii-attesa" data-ascii-src="URL-del-file.txt"> ... </h1> */
(function () {
  var h1 = document.querySelector("[data-ascii-src]");
  if (!h1 || !window.fetch) return;
  var dove = h1.querySelector(".titolo-ascii");
  if (!dove) return;

  function adatta() {
    dove.style.fontSize = "";
    var spazio = h1.clientWidth, largo = dove.offsetWidth;
    if (largo > spazio) {
      var font = parseFloat(getComputedStyle(dove).fontSize);
      dove.style.fontSize = (font * spazio / largo * 0.98) + "px";
    }
  }

  function fine(ok) {
    h1.classList.remove("ascii-attesa");
    if (!ok) return;
    h1.classList.add("ascii-pronto");
    adatta();
    window.addEventListener("resize", adatta);
  }

  fetch(h1.getAttribute("data-ascii-src"))
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    })
    .then(function (t) {
      /* toglie solo le righe vuote iniziali e gli spazi finali */
      t = t.replace(/\r/g, "").replace(/^(\s*\n)+/, "").replace(/\s+$/, "");
      if (!t) throw new Error("vuoto");
      dove.textContent = t;
      fine(true);
    })
    .catch(function () { fine(false); });
})();
