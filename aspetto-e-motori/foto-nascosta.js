// questo è un easteregg nell'index, quando passi sopra con il mouse questa immagine si ingrandisce verso il centro dello schermo
(() => {
  const colonna = document.querySelector("aside.col");
  if (!colonna) return;

  const stile = document.createElement("style");
  stile.textContent = `
html { overflow-x: hidden; }

.col:has(.foto-nascosta) {
  position: relative;
  z-index: 1000;
}

.foto-nascosta {
  position: relative;
  width: 30px;
  height: 40px;
  margin-top: 145px;
  left: 77%;
}

.foto-nascosta img {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 30px;
  max-width: none;
  pointer-events: none;
  image-rendering: pixelated;
  transition: width .4s, left .4s, bottom .4s, transform .4s;
}

.foto-nascosta:hover img {
  width: 150vw;
  left: var(--dx, 0px);
  bottom: var(--dy, 0px);
  transform: translate(-50%, 50%);
  transition:
    width 60s cubic-bezier(0.1, 0.6, 0.3, 1),
    left 6s ease-out,
    bottom 6s ease-out,
    transform 6s ease-out;
}
`;
  document.head.appendChild(stile);

  const zona = document.createElement("div");
  zona.className = "foto-nascosta";
  zona.innerHTML = '<img src="https://hub.sansovini.it/media/immagini/gatto-simpatico.webp" alt="">';
  colonna.appendChild(zona);

  zona.addEventListener("mouseenter", () => {
    const r = zona.getBoundingClientRect();
    const pagina = document.documentElement;
    zona.style.setProperty("--dx", pagina.clientWidth / 2 - r.left + "px");
    zona.style.setProperty("--dy", r.bottom - pagina.clientHeight / 2 + "px");
  });
})();
