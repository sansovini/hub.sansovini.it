class TrajectorySolver {
    constructor(engine, gameMap) {
        this.engine = engine;
        this.gameMap = gameMap;
    }

    // ═══════════════════════════════════════════════════════════
    //  ENTRY POINT
    //
    //  Strategia generale:
    //  1. Tenta la retta (formula più semplice in assoluto)
    //  2. Tenta parabole con altezza d'arco H crescente,
    //     alternando archi verso l'alto (H>0) e verso il basso (H<0).
    //     In questo modo viene sempre preferita la traiettoria
    //     geometricamente più corta, indipendentemente dalla direzione.
    //  3. Fallback con retta arrotondata a 1 decimale
    // ═══════════════════════════════════════════════════════════
    solve() {
        const p = this.gameMap.player;
        const t = this.gameMap.target;

        // 1. Retta
        const lineResult = this._tryLine(p, t);
        if (lineResult) return lineResult;

        // 2. Parabole con altezza d'arco H crescente (dal più basso al più alto,
        //    alternando su/giù per non favorire arbitrariamente una direzione)
        const arcHeights = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 7, -7, 10, -10, 13, -13];

        for (const H of arcHeights) {
            // Salta altezze che porterebbero la parabola fuori dalla mappa visiva
            if (!this._isArcInBounds(p, t, H)) continue;

            const result = this._tryParabolasFromArc(p, t, H);
            if (result) return result;
        }

        // 3. Fallback: retta con 1 decimale (non necessariamente precisa,
        //    ma sempre leggibile)
        const dx = t.x - p.x;
        const m  = parseFloat(((t.y - p.y) / dx).toFixed(1));
        return {
            formula : this._buildFormula(0, m),
            type    : "Retta (approssimata)"
        };
    }


    // ═══════════════════════════════════════════════════════════
    //  TENTATIVI RETTA
    // ═══════════════════════════════════════════════════════════
    _tryLine(p, t) {
        const dx = t.x - p.x;
        if (dx === 0) return null;

        const mExact = (t.y - p.y) / dx;
        // Prova i valori leggibili più vicini alla pendenza esatta
        for (const m of this._nearestHumanValues(mExact, 4)) {
            const formula = this._buildFormula(0, m);
            if (this.simulate(formula, p, t)) {
                return { formula, type: "Retta" };
            }
        }
        return null;
    }


    // ═══════════════════════════════════════════════════════════
    //  TENTATIVI PARABOLA CON ALTEZZA D'ARCO FISSA
    //
    //  Tecnica: curva campana
    //  ─────────────────────────────────────────────────────────
    //  Qualsiasi parabola che passa esattamente per player e target
    //  può essere scritta come:
    //
    //    y(x) = y_retta(x)  +  H · campana(x)
    //
    //  dove:
    //    y_retta(x) = p.y + m·(x − p.x)           (retta player→target)
    //    campana(x) = 4·(x−p.x)·(t.x−x) / (t.x−p.x)²
    //                 [vale 0 agli estremi e 1 esattamente al centro]
    //    H          = altezza desiderata dell'arco al punto medio
    //
    //  Espandendo in forma standard ax²+bx+c:
    //    a_ideale = −4H / (t.x−p.x)²
    //    b_ideale = m + 4H·(p.x+t.x) / (t.x−p.x)²
    //    (c è gestito automaticamente dall'engine tramite offsetC)
    //
    //  Dato a_ideale, cerchiamo i valori interi,
    //  mezzi, decimi…, ricalcoliamo b esatto per ciascuno e poi
    //  arrotondiamo anche b.
    // ═══════════════════════════════════════════════════════════
    _tryParabolasFromArc(p, t, H) {
        const dx   = t.x - p.x;
        const m    = (t.y - p.y) / dx;
        const dx2  = dx * dx;

        // Coefficienti della parabola ideale per questo H
        const a_ideal = -4 * H / dx2;
        const b_ideal =  m + 4 * H * (p.x + t.x) / dx2;

        // Tipo di arco (per la descrizione)
        const arcDir = H > 0 ? "alto" : "basso";

        // Prova i valori umani di 'a' più vicini all'ideale
        for (const a of this._nearestHumanValues(a_ideal, 5)) {
            if (a === 0) continue; // a=0 è la retta, già gestita

            // b esatto che fa passare la parabola per player E target
            // (con il sistema offsetC del MathEngine):
            //   a·(t.x²−p.x²) + b·(t.x−p.x) = t.y − p.y
            const b_exact = ((t.y - p.y) - a * (t.x * t.x - p.x * p.x)) / dx;

            // Prova i valori umani di 'b' più vicini a b_exact
            for (const b of this._nearestHumanValues(b_exact, 4)) {
                const formula = this._buildFormula(a, b);
                if (this.simulate(formula, p, t)) {
                    const aType = this._coeffLabel(a);
                    return { formula, type: `Parabola ${arcDir} (a ${aType})` };
                }
            }
        }
        return null;
    }


    // ═══════════════════════════════════════════════════════════
    //  CONTROLLO LIMITI MAPPA
    //  Verifica che la parabola ideale per quell'H non esca
    //  oltre i limiti visivi del canvas (±15 in Y).
    // ═══════════════════════════════════════════════════════════
    _isArcInBounds(p, t, H) {
        const MAP_Y_LIMIT = 14; // margine rispetto al limite canvas di ±15
        const midY = (p.y + t.y) / 2;
        const peakY = midY + H;
        return Math.abs(peakY) <= MAP_Y_LIMIT;
    }


    // ═══════════════════════════════════════════════════════════
    //  VALORI PIÙ VICINI
    //  Restituisce fino a `k` valori leggibili/digitabili
    //  ordinati per distanza dal valore target.
    //
    //  Gerarchia di semplicità (da più semplice a più complessa):
    //    Interi: 0, ±1, ±2, ±3
    //    Mezzi:  ±0.5, ±1.5, ±2.5
    //    Decimi: ±0.1 … ±0.9
    //    Piccoli: ±0.05, ±0.02, ±0.03, ±0.01
    // ═══════════════════════════════════════════════════════════
    _nearestHumanValues(target, k = 4) {
        const HUMAN_POOL = [
            // Interi
            0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5,
            // Mezzi
            0.5, -0.5, 1.5, -1.5, 2.5, -2.5,
            // Decimi
            0.1, -0.1, 0.2, -0.2, 0.3, -0.3,
            0.4, -0.4, 0.6, -0.6, 0.7, -0.7,
            0.8, -0.8, 0.9, -0.9,
            // Piccoli (utili quando player è lontano dall'origine)
            0.05, -0.05, 0.02, -0.02, 0.03, -0.03, 0.01, -0.01,
        ];

        return HUMAN_POOL
            .slice() // non modifica l'originale
            .sort((a, b) => Math.abs(a - target) - Math.abs(b - target))
            .slice(0, k);
    }


    // ═══════════════════════════════════════════════════════════
    //  COSTRUTTORE FORMULA LEGGIBILE
    //  Produce stringhe come:
    //    "2 * x^2 + 3 * x"    "-0.05 * x^2 - 0.1 * x"    "0.5 * x"
    //  Omette i termini nulli e gestisce i segni correttamente.
    // ═══════════════════════════════════════════════════════════
    _buildFormula(a, b) {
        const parts = [];

        if (a !== 0) {
            parts.push(`${a} * x^2`);
        }

        if (b !== 0) {
            if (parts.length === 0) {
                parts.push(`${b} * x`);
            } else {
                parts.push(b > 0
                    ? `+ ${b} * x`
                    : `- ${Math.abs(b)} * x`
                );
            }
        }

        return parts.length === 0 ? "0" : parts.join(" ");
    }


    // ═══════════════════════════════════════════════════════════
    //  ETICHETTA LEGGIBILE DEL COEFFICIENTE
    // ═══════════════════════════════════════════════════════════
    _coeffLabel(a) {
        const abs = Math.abs(a);
        if (abs >= 1)    return "intero";
        if (abs >= 0.5)  return "mezzo";
        if (abs >= 0.1)  return "decimale";
        return "piccolo";
    }


    // ═══════════════════════════════════════════════════════════
    //  SIMULATORE
    //  Esegue un volo fantasma per verificare che la formula
    //  eviti tutti gli ostacoli e colpisca il bersaglio.
    //  Logica originale invariata.
    // ═══════════════════════════════════════════════════════════
    simulate(formulaStr, p, t) {
        if (!this.engine.setFunction(formulaStr, p.x, p.y)) return false;

        const STEPS = 80;
        const dx    = (t.x - p.x) / STEPS;

        let currX     = p.x;
        let prevX     = p.x;
        let prevY     = p.y;
        let hitTarget = false;

        for (let i = 1; i <= STEPS + 5; i++) {
            currX += dx;
            const currY = this.engine.evaluateAt(currX);
            if (currY === null) return false;

            // Collisione con ostacoli → formula scartata
            for (const obs of this.gameMap.obstacles) {
                if (this.engine.checkLineCircleCollision(
                    prevX, prevY, currX, currY,
                    obs.x, obs.y, obs.radius
                )) return false;
            }

            // Collisione col bersaglio
            if (!hitTarget && this.engine.checkLineCircleCollision(
                prevX, prevY, currX, currY,
                t.x, t.y, t.radius
            )) {
                hitTarget = true;
            }

            prevX = currX;
            prevY = currY;
        }

        return hitTarget;
    }
}