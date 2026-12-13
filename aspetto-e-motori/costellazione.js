// Ciao visitatore, se sei entrato in questa pagina è probabilmente perchè eri curioso di scoprire come ho fatto l'animazione in ASCII che uso come sfondo delle mie pagine. ecco qua la realtà svelata nella sua semplicità. Buona lettura.


// OPACITÀ SFONDO
const COSTELLAZIONE_OPACITY = 0.7; // (0.1 = invisibile, 1.0 = solido)

/* INIZIO  */
(function () {
  // Applica l'opacità al pre che funge da sfondo ASCII
  document.getElementById("costellazione").style.opacity =
    COSTELLAZIONE_OPACITY;

  (function () {
    /* Parametri */
    const STARS_COUNT = 230; // Numero di stelle su schermo
    const SPEED = 0.6; // Velocità
    const FOV = 80; // FOV
    const CHARSET = " .:+*#@"; // Standard
    const DIRECTION = 1; // 1 = piu vicino , -1 = più lontano
    const WARP = false;

    /* Stato */
    const screen = document.getElementById("costellazione");
    let cols = 80,
      rows = 24;
    let buf = [];
    let stars = [];
    let lastTime = performance.now();

    /* Helper  */
    function clampInt(v, lo, hi, def) {
      return Number.isFinite(v)
        ? Math.max(lo, Math.min(hi, Math.floor(v)))
        : def;
    }

    /* Dimensioni dei caratteri */
    const measureSpan = document.createElement("span");
    measureSpan.textContent = 'XAWQOLRJNM()!"#%&<>|jiqpf?+[]o';
    Object.assign(measureSpan.style, {
      position: "absolute",
      left: "-9999px",
      top: "-9999px",
      visibility: "hidden",
      whiteSpace: "pre",
      fontFamily: getComputedStyle(screen).fontFamily,
      fontSize: getComputedStyle(screen).fontSize,
    });
    document.body.appendChild(measureSpan);

    function getCharSize() {
      const cs = getComputedStyle(screen);
      const w = measureSpan.getBoundingClientRect().width / 30;
      const lh = parseFloat(cs.lineHeight);
      const fs = parseFloat(cs.fontSize) || 12;
      return {
        w: Number.isFinite(w) && w > 0 ? w : 0.6 * fs,
        h: Number.isFinite(lh) && lh > 0 ? lh : fs,
      };
    }

    /* Ingrandimenti  */
    function resize() {
      const { w, h } = getCharSize();
      cols = clampInt(window.innerWidth / w, 10, 600, 80);
      rows = clampInt(window.innerHeight / h, 10, 400, 24);
      buf = new Array(rows).fill(null).map(() => new Array(cols).fill(" "));
      initStars(STARS_COUNT);
    }

    /* Stelle  */
    function randStar(near, far) {
      const n = () => 0.9 * (2 * Math.random() - 1);
      const z = near
        ? 0.2 + 0.5 * Math.random()
        : far
          ? 1.2 + 1.8 * Math.random()
          : 0.2 + 2.8 * Math.random();
      return { x: n(), y: n(), z };
    }

    function initStars(n) {
      while (stars.length < n) stars.push(randStar(true));
      if (stars.length > n) stars.length = n;
    }

    /* Project  */
    function project(star) {
      return {
        sx: Math.floor(cols / 2 + (star.x / star.z) * FOV),
        sy: Math.floor(rows / 2 + (star.y / star.z) * (FOV * (rows / cols))),
      };
    }

    /* selettore distnza  */
    function charForZ(z) {
      const t = Math.max(0, Math.min(1, (3 - z) / 2.8));
      const idx = Math.min(CHARSET.length - 1, Math.floor(t * CHARSET.length));
      return CHARSET[idx];
    }

    /* Plot  */
    function plot(ch, sx, sy) {
      if (sx >= 0 && sx < cols && sy >= 0 && sy < rows) buf[sy][sx] = ch;
    }

    /* frame  */
    function draw() {
      // Libera buffer
      for (let r = 0; r < rows; r++) buf[r].fill(" ");

      // Disegna
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const { sx, sy } = project(s);
        plot(charForZ(s.z), sx, sy);

        // disattivato!
        if (WARP) {
          for (let t = 1; t <= 2; t++) {
            const tz = s.z + 0.05 * t * DIRECTION;
            if (tz > 0.15 && tz < 3.1) {
              const p = project({ x: s.x, y: s.y, z: tz });
              plot(".", p.sx, p.sy);
            }
          }
        }
      }

      // Render al DOM
      let out = "";
      for (let r = 0; r < rows; r++) {
        out += buf[r].join("") + (r < rows - 1 ? "\n" : "");
      }
      screen.textContent = out;
    }

    /* Fisica generale */
    function update(dt) {
      const speed = SPEED * (WARP ? 2.2 : 1);
      for (let i = 0; i < stars.length; i++) {
        stars[i].z -= dt * speed * DIRECTION;
        if (DIRECTION === 1 && stars[i].z <= 0.12)
          stars[i] = randStar(false, false);
        if (DIRECTION === -1 && stars[i].z >= 3.2)
          stars[i] = randStar(false, true);
      }
    }

    /* loop animazione  */
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt);
      draw();
      requestAnimationFrame(loop);
    }

    /* Avvio */
    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(loop);
  })();
})();
