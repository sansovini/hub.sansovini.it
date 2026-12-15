// questo è un easteregg nell'index, quando passi sopra con il mouse questa immagine si ingrandisce verso il centro dello schermo
(() => {
  const colonna = document.querySelector("aside.col"); // colonna del guestbook
  if (!colonna) return;

  const stile = document.createElement("style");
  stile.textContent = `
/* Foto nascosta: sotto al guestbook. Al passaggio del mouse cresce
   sempre di più, sempre più lentamente */

/* evita la barra di scorrimento orizzontale quando il gatto è enorme */
html { overflow-x: hidden; }

/* la colonna del gatto sta sopra al resto della pagina */
.col:has(.foto-nascosta) {
  position: relative;
  z-index: 1000;
}

/* zona sensibile: per spostare il gatto cambia margin-top e left */
.foto-nascosta {
  position: relative;
  width: 30px;
  height: 40px;
  margin-top: 145px;   /* distanza sotto al guestbook */
  left: 77%;           /* posizione orizzontale nella colonna */
}

.foto-nascosta img {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 30px;
  max-width: none;
  pointer-events: none;      /* conta solo la zona piccola */
  image-rendering: pixelated; /* sgranata apposta */
  transition: width .4s, left .4s, bottom .4s, transform .4s; /* ritorno rapido */
}

.foto-nascosta:hover img {
  width: 150vw;              /* grandezza massima */
  left: var(--dx, 0px);      /* centro dello schermo, calcolato qui sotto */
  bottom: var(--dy, 0px);
  transform: translate(-50%, 50%);
  transition:
    width 60s cubic-bezier(0.1, 0.6, 0.3, 1),  /* parte veloce, poi rallenta */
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

  // quanto deve spostarsi la foto per arrivare al centro dello schermo
  zona.addEventListener("mouseenter", () => {
    const r = zona.getBoundingClientRect();
    const pagina = document.documentElement;
    zona.style.setProperty("--dx", pagina.clientWidth / 2 - r.left + "px");
    zona.style.setProperty("--dy", r.bottom - pagina.clientHeight / 2 + "px");
  });
})();
