/*
 * una bruttura mai vista prima, lo ammetto è proprio brutto, non perderò nemmeno altro tempo per migliorarlo con l'ia
 *
 * esplosione-ascii.js
 * Effetto di esplosione in ASCII art da utilizzare come sfondo
 * id="matrix-canvas"
 *
 * Boh è brutta non la uso alla fine
 * ========================================================================== */
(function () {
    'use strict';

    const canvas = document.getElementById('matrix-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Posizionamento (nel caso me lo sia dimenticato nel CSS)
    canvas.style.position = 'fixed';
    canvas.style.top      = '0';
    canvas.style.left     = '0';
    canvas.style.zIndex   = '-1';

    const CHARS   = ['*','.','+','x','X','#','@','%','&','$','=','-','/','\\','|'];
    const FONT    = 14;
    const DURATA  = 3200;   // ms di animazione principale
    const FADE    = 800;    // ms di dissolvenza finale

    const cx = () => canvas.width  / 2;
    const cy = () => canvas.height / 2;

    const startTime = performance.now();
    const particelle = [];
    const onde = [];

    /* fuoco iniziale */
    const NUM_CORE = 500;
    for (let i = 0; i < NUM_CORE; i++) {
        const ang   = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 480;   // px/s
        particelle.push({
            x: cx(),
            y: cy(),
            vx: Math.cos(ang) * speed * 0.016,
            vy: Math.sin(ang) * speed * 0.016,
            born: startTime,
            life: 600 + Math.random() * 1800,
            char: CHARS[(Math.random() * CHARS.length) | 0]
        });
    }

    /* ONDE D'URTO CONCENTRICHE */
    for (let i = 0; i < 4; i++) {
        onde.push({
            born: startTime + i * 120,
            maxR: Math.max(canvas.width, canvas.height) * 0.75,
            dur:  1600,
            char: ['#','=','+','.'][i]
        });
    }

    function disegna(now) {
        const elapsed = now - startTime;

        // Dissolvenza progressiva per creare scia
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font         = FONT + 'px monospace';
        ctx.textBaseline = 'top';
        ctx.textAlign    = 'left';

        // Flash iniziale
        if (elapsed < 200) {
            const a = 1 - elapsed / 200;
            ctx.fillStyle = 'rgba(255, 200, 120, ' + (a * 0.55) + ')';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Onde d'urto
        for (const w of onde) {
            const t = now - w.born;
            if (t < 0 || t > w.dur) continue;
            const p = t / w.dur;
            const r = p * w.maxR;
            const alpha = (1 - p) * 0.9;
            const steps = 80 + Math.floor(r / 8);
            ctx.fillStyle =
                'rgba(255,' +
                Math.floor(120 + 135 * (1 - p)) + ',' +
                Math.floor(40 * (1 - p)) + ',' + alpha + ')';
            for (let a = 0; a < steps; a++) {
                const ang = (a / steps) * Math.PI * 2;
                const x = cx() + Math.cos(ang) * r;
                const y = cy() + Math.sin(ang) * r * 0.6;   // onda ellittica
                ctx.fillText(w.char, x, y);
            }
        }

        // Particelle
        for (let i = particelle.length - 1; i >= 0; i--) {
            const p = particelle[i];
            const t = now - p.born;
            if (t > p.life) { particelle.splice(i, 1); continue; }
            p.x += p.vx * 16;
            p.y += p.vy * 16;
            p.vx *= 0.985;
            p.vy *= 0.985;
            const r = 1 - t / p.life;
            ctx.fillStyle =
                'rgba(255,' +
                Math.floor(180 * r + 40) + ',' +
                Math.floor(60 * r) + ',' + r + ')';
            ctx.fillText(p.char, p.x, p.y);
        }

        // Nuovi spark solo nella prima fase
        if (elapsed < 1200 && Math.random() < 0.5) {
            for (let k = 0; k < 2; k++) {
                const ang   = Math.random() * Math.PI * 2;
                const speed = 100 + Math.random() * 500;
                particelle.push({
                    x: cx(),
                    y: cy(),
                    vx: Math.cos(ang) * speed * 0.016,
                    vy: Math.sin(ang) * speed * 0.016,
                    born: now,
                    life: 400 + Math.random() * 1400,
                    char: CHARS[(Math.random() * CHARS.length) | 0]
                });
            }
        }

        if (elapsed < DURATA) {
            requestAnimationFrame(disegna);
        } else {
            // Fade finale
            const fadeStart = now;
            (function fade(now2) {
                const ft = now2 - fadeStart;
                ctx.fillStyle = 'rgba(0, 0, 0, ' + Math.min(0.18, 0.03 + ft / 1500) + ')';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                if (ft < FADE) requestAnimationFrame(fade);
            })(now);
        }
    }

    requestAnimationFrame(disegna);
})();
