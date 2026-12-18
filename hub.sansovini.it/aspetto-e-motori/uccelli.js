

(function () {
  "use strict";

  // REGOLAZIONI
  const NUM_UCCELLI = 8;       // Quanti uccelli ci sono nello stormo
  const VELOCITA_VOLO = 0.25;  // Velocità dello spostamento (più piccolo = più lento)
  const VELOCITA_ALI = 1.8;    // Velocità del battito d'ali


  const OUTPUT_ID = "uccelli-output";
  let out = document.getElementById(OUTPUT_ID);

  if (!out) {
    out = document.createElement("pre");
    out.id = OUTPUT_ID;
    document.body.insertBefore(out, document.body.firstChild);
  }

  out.setAttribute("aria-hidden", "true");
  Object.assign(out.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100vw",
    height: "100vh",
    margin: "0",
    padding: "0",
    overflow: "hidden",
    pointerEvents: "none",
    userSelect: "none",
    zIndex: "0",
    whiteSpace: "pre",
    font: "12px/14px monospace",
    color: "rgba(255, 255, 255, 0.65)",
    background: "transparent"
  });


  const contenuto = document.getElementById("archive-content");
  if (contenuto && getComputedStyle(contenuto).position === "static") {
    contenuto.style.position = "relative";
    contenuto.style.zIndex = "1";
  }

  let cols = 0;
  let rows = 0;
  let griglia = [];

  function calcolaDimensioni() {
    cols = Math.ceil(window.innerWidth / 7.2);
    rows = Math.ceil(window.innerHeight / 14);
    griglia = new Array(cols * rows);
  }

  // Disegna dell'uccello in base alla distanza (lontano -> vicino)
  const MODELLI = [
    [" . ", " v ", " . "],        // Molto lontano
    [" v ", " ~ ", " ^ "],        // Lontano
    ["/v\\", "-v-", "\\^/"],      // Medio
    ["/\\/\\", "\\  /", "/  \\"]   // Vicino
  ];

  // traiettorie
  const uccelli = [];
  for (let i = 0; i < NUM_UCCELLI; i++) {
    uccelli.push({
      offsetOscillazione: Math.random() * 100,
      quotaBase: 0.15 + Math.random() * 0.35,
      tempoAli: Math.random() * 10
    });
  }

  function aggiorna(t) {
    griglia.fill(" ");

    for (let u of uccelli) {
      // da sinistra a destra e viceversa
      const movimentoX = Math.sin(t * VELOCITA_VOLO + u.offsetOscillazione);
      
      // Movimento avanti indietro
      const distanzaZ = (Math.sin(t * VELOCITA_VOLO * 0.7 + u.offsetOscillazione) + 1) / 2;

      // Coordinate sullo schermo
      const x = Math.floor(((movimentoX + 1) / 2) * (cols - 12) + 2);
      const y = Math.floor(u.quotaBase * rows + Math.cos(t * 0.2 + u.offsetOscillazione) * 2);

      // Scelta grandezza
      const livelloDistanza = Math.floor(distanzaZ * (MODELLI.length - 1));
      const fotogrammi = MODELLI[livelloDistanza];

      // Animazione del battito d'ali
      const frameIdx = Math.floor((t * VELOCITA_ALI + u.tempoAli) % fotogrammi.length);
      const testoUccello = fotogrammi[frameIdx];

      // Scrittura
      if (y >= 0 && y < rows) {
        const posX = x - Math.floor(testoUccello.length / 2);
        for (let i = 0; i < testoUccello.length; i++) {
          const colTarget = posX + i;
          if (colTarget >= 0 && colTarget < cols) {
            const char = testoUccello[i];
            if (char !== " ") {
              griglia[y * cols + colTarget] = char;
            }
          }
        }
      }
    }

    // Rendering
    let testoFinale = "";
    for (let r = 0; r < rows; r++) {
      testoFinale += griglia.slice(r * cols, (r + 1) * cols).join("") + "\n";
    }
    out.textContent = testoFinale;
  }

  calcolaDimensioni();
  window.addEventListener("resize", calcolaDimensioni);

  // Ciclo animazione
  function loop(timestamp) {
    aggiorna(timestamp / 1000);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
