class GameMap {
    constructor() {
        this.player    = { x: -15, y: 0,  radius: 0.5, color: '#00ff00' };
        this.target    = { x:  15, y: 0,  radius: 0.8, color: '#ff0000', hp: 100 };
        this.obstacles = [];
        this.solution  = null; // formula soluzione (usata dal solver come scorciatoia)
    }

    // ═══════════════════════════════════════════════════════════
    //  GENERAZIONE MAPPA
    //
    //  Processo:
    //  1. Genera player e target in posizioni casuali reali
    //  2. Genera 5 ostacoli evitando sovrapposizioni tra loro, 
    //     con il player e con il target, distribuendoli equamente.
    //  3. Trova la traiettoria minima che evita gli ostacoli
    //     tra tutte le funzioni candidati (retta → parabole con arco
    //     crescente), nell'ordine di semplicità geometrica
    //  4. Aggiusta target.y di al massimo ±MAX_ADJ unità per far sì
    //     che i coefficienti di quella funzione siano leggibili
    //     (interi > mezzi > 1 decimale), lasciandolo invariato
    //     se nessun snap è disponibile entro la soglia
    // ═══════════════════════════════════════════════════════════
    generateRandomMap() {
        // ── 1. Posizioni casuali ──────────────────────────────
        this.player.x = -(8  + Math.random() * 7);   // da -8  a -15
        this.player.y = (Math.random() * 20) - 10;   // da -10 a +10
        this.target.x =  (8  + Math.random() * 7);   // da  8  a +15
        this.target.y = (Math.random() * 20) - 10;   // da -10 a +10
        this.target.hp = 100;
        this.solution  = null;

        // ── 2. Generazione Ostacoli Intelligente ──────────────
        this.obstacles = [];
        const numObstacles = 5;
        const maxAttempts = 50; // Evita loop infiniti se la mappa è troppo stretta

        for (let i = 0; i < numObstacles; i++) {
            let valid = false;
            let attempts = 0;
            let obs;

            while (!valid && attempts < maxAttempts) {
                attempts++;
                obs = {
                    // Allargato il range X (da -12 a +12) per distribuirli meglio al centro
                    x      : (Math.random() * 24) - 12,
                    y      : (Math.random() * 20) - 10,
                    // Maggiore varianza per le dimensioni (raggio tra 1.5 e 4.5)
                    radius : 1.5 + Math.random() * 3.0,
                    color  : '#555555'
                };

                valid = true;

                // A. Controllo distanza dal Player (raggio ostacolo + raggio player + margine)
                const distPlayer = Math.hypot(obs.x - this.player.x, obs.y - this.player.y);
                if (distPlayer < obs.radius + this.player.radius + 1.5) valid = false;

                // B. Controllo distanza dal Target (raggio ostacolo + raggio target + margine)
                const distTarget = Math.hypot(obs.x - this.target.x, obs.y - this.target.y);
                if (distTarget < obs.radius + this.target.radius + 1.5) valid = false;

                // C. Controllo sovrapposizione con altri ostacoli (Anti-Ammassamento)
                if (valid) {
                    for (let j = 0; j < this.obstacles.length; j++) {
                        const other = this.obstacles[j];
                        const distObs = Math.hypot(obs.x - other.x, obs.y - other.y);
                        // Aggiungo un margine di 1.0 per evitare che si tocchino
                        if (distObs < (obs.radius + other.radius + 1.0)) {
                            valid = false;
                            break;
                        }
                    }
                }
            }
            
            // Aggiungiamo l'ostacolo (anche se ha esaurito i tentativi, 
            // ma con i valori attuali è molto raro che fallisca 50 volte)
            this.obstacles.push(obs);
        }

        // ── 3-4. Snap millimetrico ────────────────────────────
        const snap = this._findSnap(
            this.player.x, this.player.y,
            this.target.x, this.target.y,
            this.obstacles
        );

        if (snap) {
            this.target.y = snap.ty_new;
            this.solution  = { formula: snap.formula, a: snap.a, b: snap.b };
        }
        // Se snap === null lasciamo tutto invariato; il solver troverà
        // comunque una soluzione con coefficienti decimali.
    }

    // ═══════════════════════════════════════════════════════════
    //  SNAP MILLIMETRICO
    //
    //  Cerca la coppia (funzione, quantizzazione) tale che:
    //    • la curva eviti tutti gli ostacoli
    //    • il target debba spostarsi di al massimo MAX_ADJ unità in Y
    //    • i coefficienti siano il più leggibili possibile
    //
    //  Ordine di ricerca (dal più semplice al più complesso):
    //    1. Retta  m·x                (coefficienti interi → mezzi → 1 dec)
    //    2. Parabola a·x² + b·x       (a poi b, stessa gerarchia)
    //       con altezza arco H crescente (|H|=1, 2, 3 … 10)
    //       alternando arco verso l'alto e verso il basso
    // ═══════════════════════════════════════════════════════════
    _findSnap(px, py, tx, ty, obstacles) {
        const DX      = tx - px;
        const MAX_ADJ = 2.0; // spostamento massimo consentito su target.y

        // Valori candidati ordinati per semplicità (interi > mezzi > 1 dec)
        const COEFF = [
            -5,-4,-3,-2,-1, 0, 1, 2, 3, 4, 5,        // interi
            -2.5,-1.5,-0.5, 0.5, 1.5, 2.5,            // mezzi
            -0.9,-0.8,-0.7,-0.6,-0.4,-0.3,
            -0.2,-0.1, 0.1, 0.2, 0.3, 0.4,
             0.6, 0.7, 0.8, 0.9,                      // 1 decimale
        ];

        const A_COEFF = [
            -1, 1,-2, 2,-3, 3,
            -0.5, 0.5,-1.5, 1.5,
            -0.1, 0.1,-0.2, 0.2,-0.3, 0.3,
            -0.05, 0.05,-0.02, 0.02,
        ];

        // Funzione helper: la curva reale (con offsetC) è libera da ostacoli?
        const isClear = (formulaFn) => {
            const STEPS  = 60;
            const step   = DX / STEPS;
            const offset = py - formulaFn(px);
            let prevX = px, prevY = py;
            for (let i = 1; i <= STEPS + 3; i++) {
                const currX = px + i * step;
                const currY = formulaFn(currX) + offset;
                for (const obs of obstacles) {
                    const sdx = currX - prevX, sdy = currY - prevY;
                    const fx  = prevX - obs.x,  fy  = prevY - obs.y;
                    const a   = sdx*sdx + sdy*sdy;
                    const b   = 2*(fx*sdx + fy*sdy);
                    const c   = fx*fx + fy*fy - obs.radius*obs.radius;
                    const disc = b*b - 4*a*c;
                    if (disc >= 0) {
                        const sq = Math.sqrt(disc);
                        const t1 = (-b - sq) / (2*a);
                        const t2 = (-b + sq) / (2*a);
                        if ((t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1)) return false;
                    }
                }
                prevX = currX; prevY = currY;
            }
            return true;
        };

        // Funzione helper: costruisce la stringa formula
        const buildStr = (a, b) => {
            if (a === 0) return b === 0 ? '0' : `${b} * x`;
            let s = `${a} * x^2`;
            if (b > 0) s += ` + ${b} * x`;
            else if (b < 0) s += ` - ${Math.abs(b)} * x`;
            return s;
        };

        // ── 1. Retta ─────────────────────────────────────────
        for (const m of COEFF) {
            const ty_new = py + m * DX;
            if (Math.abs(ty_new - ty) > MAX_ADJ) continue;
            if (Math.abs(ty_new) > 13) continue;
            if (isClear(x => m * x)) {
                return { formula: buildStr(0, m), a: 0, b: m, ty_new };
            }
        }

        // ── 2. Parabole (H crescente, alternato su/giù) ──────
        const arcHeights = [1,-1, 2,-2, 3,-3, 4,-4, 5,-5, 7,-7, 10,-10];
        for (const H of arcHeights) {
            // Limite canvas: il picco della parabola deve stare in ±13
            if (Math.abs((py + ty) / 2 + H) > 13) continue;

            for (const a of A_COEFF) {
                for (const b of COEFF) {
                    // Con a e b fissati, il target che soddisfa esattamente
                    // la formula è: ty_new = py + a*(tx²-px²) + b*DX
                    const ty_new = py + a * (tx*tx - px*px) + b * DX;
                    if (Math.abs(ty_new - ty) > MAX_ADJ) continue;
                    if (Math.abs(ty_new) > 13) continue;
                    if (isClear(x => a*x*x + b*x)) {
                        return { formula: buildStr(a, b), a, b, ty_new };
                    }
                }
            }
        }

        return null; // nessun snap trovato → lascia le coordinate invariate
    }
}