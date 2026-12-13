class MathEngine {
    constructor() {
        this.compiledFunction = null;
        this.offsetC = 0; // Nuova variabile per la traslazione verticale
    }

    // Compila la stringa dell'utente
    // Restituisce true se valida, false se contiene errori
    // passa anche la posizione esatta del giocatore
    setFunction(expression, playerX, playerY) {
        try {
            this.compiledFunction = math.compile(expression);
            
            // 1. Calcola il valore puro della funzione dove si trova il giocatore
            let rawY = this.compiledFunction.evaluate({ x: playerX });
            
            // 2. Calcola l'offset C in modo che f(x) + C = playerY
            this.offsetC = playerY - rawY;
            
            return true;
        } catch (error) {
            console.error("Funzione non valida:", error.message);
            return false;
        }
    }
    // Calcola il valore Y data una X
   evaluateAt(x) {
    if (!this.compiledFunction) return null;
    
    // Proviamo a calcolare senza validazioni rigide
    try {
        let y = this.compiledFunction.evaluate({ x: x });
        return y + this.offsetC;
    } catch (error) {
        return null; // Restituisce null solo se c'è un errore critico di sintassi
    }
}

    // Controllo collisione matematica (circolare)
    checkCollision(x1, y1, x2, y2, radius) {
        let distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
        return distance <= radius;
    }

    // Risolvere i Teletrasporti (Collisione Segmento-Cerchio)
    // Controlla se il segmento tra (x1,y1) e (x2,y2) interseca un cerchio di raggio 'r' centrato in (cx,cy)
checkLineCircleCollision(x1, y1, x2, y2, cx, cy, r) {
    // Vettore del segmento
    let dx = x2 - x1;
    let dy = y2 - y1;
    
    // Vettore dal punto di inizio al centro del cerchio
    let fx = x1 - cx;
    let fy = y1 - cy;
    
    let a = dx * dx + dy * dy;
    let b = 2 * (fx * dx + fy * dy);
    let c = (fx * fx + fy * fy) - r * r;
    
    let discriminant = b * b - 4 * a * c;
    if (discriminant >= 0) {
        // Esiste un'intersezione con la retta, verifichiamo se è dentro il segmento
        discriminant = Math.sqrt(discriminant);
        let t1 = (-b - discriminant) / (2 * a);
        let t2 = (-b + discriminant) / (2 * a);
        
        // Se t è compreso tra 0 e 1, l'intersezione è sul segmento
        if (t1 >= 0 && t1 <= 1) return true;
        if (t2 >= 0 && t2 <= 1) return true;
    }
    return false;
}
}