// ================================================================
// === il mio bellissimo ed unico nel suo genere fuoco in ascii ===
// ================================================================

(function () {
  "use strict";

  // --- IMPOSTAZIONE TRASPARENZA FIAMMA ---
  const OPACITY_LEVEL = 0.7; // <--- MODIFICA L'OPACITA DELLA FIAMMA (0.1 invisibile, 1.0 solido)
  // --------------------

  const fireEl = document.getElementById("fire-output");

  // Palette convertita in RGBA
  const palette = [
    "rgba(0,0,0,0)", // Nero (completamente trasparente)
    `rgba(26,0,0,${OPACITY_LEVEL})`, // #1a0000
    `rgba(61,4,4,${OPACITY_LEVEL})`, // #3d0404
    `rgba(96,8,8,${OPACITY_LEVEL})`, // #600808
    `rgba(138,16,16,${OPACITY_LEVEL})`, // #8a1010
    `rgba(184,32,32,${OPACITY_LEVEL})`, // #b82020
    `rgba(224,64,64,${OPACITY_LEVEL})`, // #e04040
    `rgba(240,128,96,${OPACITY_LEVEL})`, // #f08060
    `rgba(255,192,160,${OPACITY_LEVEL})`, // #ffc0a0
    `rgba(255,255,255,${OPACITY_LEVEL})`, // #ffffff
  ];

  const chars = " .:-=+*#%@";

  let cols, rows, heatMap;
  let sparks = [];

  function initFire() {
    const charW = 9;
    const charH = 15;
    cols = Math.ceil(window.innerWidth / charW);
    rows = Math.ceil(window.innerHeight / charH);
    heatMap = new Float32Array(cols * rows).fill(0);
  }

  function doFire() {
    // Base del fuoco
    for (let x = 0; x < cols; x++) {
      heatMap[(rows - 1) * cols + x] = Math.random() > 0.3 ? 10 : 0;
    }

    // Propagazione delle fiamme
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols; x++) {
        const srcIdx = (y + 1) * cols + x;
        const r = Math.floor(Math.random() * 3) - 1;
        const destX = (x + r + cols) % cols;
        const destIdx = y * cols + destX;
        const decay = Math.random() * 0.6;
        heatMap[destIdx] = Math.max(0, heatMap[srcIdx] - decay);
      }
    }

    // Logica Scintille
    if (Math.random() > 0.85) {
      // Frequenza scintille (più alto = meno frequenti)
      sparks.push({
        x: Math.floor(Math.random() * cols),
        y: rows - 1,
        life: 1.0,
        drift: (Math.random() - 0.5) * 0.5, // Direzione casuale scintille
      });
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].y -= 0.23; // Velocità di salita (più basso = più lente)
      sparks[i].x += sparks[i].drift;
      sparks[i].life -= 0.0065; // Durata vita della scintilla (più alta = più duratura)

      if (sparks[i].life <= 0 || sparks[i].y < 0) {
        sparks.splice(i, 1);
      }
    }
  }

  function renderFire() {
    let html = "";
    for (let y = 0; y < rows; y++) {
      let row = "";
      for (let x = 0; x < cols; x++) {
        // Controlla se c'è una scintilla in questa posizione
        let hasSpark = sparks.find(
          (s) => Math.floor(s.x) === x && Math.floor(s.y) === y,
        );

        if (hasSpark) {
          // L'opacità della scintilla dipende dalla sua variabile 'life'
          row += `<span style="color:rgba(255,255,255,${hasSpark.life}); font-weight:bold;">*</span>`;
        } else {
          const heat = heatMap[y * cols + x];
          const char = chars[Math.min(chars.length - 1, Math.floor(heat))];
          const color = palette[Math.min(9, Math.floor(heat))];
          if (heat > 0.5) {
            row += `<span style="color:${color}">${char}</span>`;
          } else {
            row += " ";
          }
        }
      }
      html += row + "\n";
    }
    fireEl.innerHTML = html;
  }

  window.addEventListener("resize", initFire);
  initFire();

  // MODULAZIONE VELOCITÀ (FPS)
  let lastTime = 0;
  const targetFps = 18; // VELOCITÀ FPS DELLA FIAMMA E SCINTILLE

  function loop(timestamp) {
    const interval = 1000 / targetFps;
    const deltaTime = timestamp - lastTime;

    if (deltaTime > interval) {
      doFire();
      renderFire();
      lastTime = timestamp - (deltaTime % interval);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
