const renderer = new Renderer('gameCanvas');
const engine = new MathEngine();
const gameMap = new GameMap();

let isShooting = false;
let currentX = 0;
let prevX = 0;
let prevY = 0;
let projectilePath = [];
let totalLineLength = 0; // Contatore inchiostro
const MAX_INK = 300;     // Lunghezza massima della curva consentita

gameMap.generateRandomMap();

document.getElementById('fireButton').addEventListener('click', () => {
    if (isShooting) return;

    const inputFunc = document.getElementById('functionInput').value;
    
    if (engine.setFunction(inputFunc, gameMap.player.x, gameMap.player.y)) {
        currentX = gameMap.player.x;
        prevX = gameMap.player.x;
        prevY = gameMap.player.y;
        projectilePath = []; 
        totalLineLength = 0;
        isShooting = true;
        
        // Reset telecamera all'inizio dello sparo
        renderer.cameraX = 0;
        renderer.cameraY = 0;
        
        requestAnimationFrame(gameLoop);
    } else {
        showNotification("Errore di sintassi nella funzione!");
    }
});

// Inizializzazione del Risolutore della funzione
const solver = new TrajectorySolver(engine, gameMap);
const solverOutput = document.getElementById('solverOutput'); // Devi aggiungere questo div nell'HTML se non c'è

document.getElementById('solveButton').addEventListener('click', () => {
    // Trova la soluzione migliore simulando i tiri
    const suggestion = solver.solve();
    
    // Inserisci automaticamente la formula nella barra di input
    document.getElementById('functionInput').value = suggestion.formula;
    
    // Mostra il risultato all'utente
    showNotification(`Analisi Completata: [${suggestion.type}]\nFormula suggerita: ${suggestion.formula}\n\nLa formula è stata inserita, premi INVIO per testarla!`);
});

// Il Game Loop ora gestisce la velocità aumentata tramite sub-stepping
function gameLoop() {
    // VELOCITÀ DEL GIOCO: quanti micro-passi matematici fare in UN SINGOLO frame visivo.
    // Aumenta questo numero (es. 4, 6, 8) per rendere il proiettile più veloce.
    const PHYSICS_STEPS_PER_FRAME = 5; 
    
    // Dimensione del singolo micro-passo sulla X
    const STEP_SIZE = 0.05; 

    // Eseguiamo i calcoli fisici più volte all'interno dello stesso frame
    for (let step = 0; step < PHYSICS_STEPS_PER_FRAME; step++) {
        
        currentX += STEP_SIZE; 
        let currentY = engine.evaluateAt(currentX);

        // Se la Y incontra un asintoto o un errore matematico, esplode
        if (currentY === null) {
            showNotification("Errore matematico! il proiettile è esploso.");
            explode(prevX, prevY);
            return; // Interrompe immediatamente il frame
        }

        // Calcolo lunghezza inchiostro consumato
        let segmentLength = Math.sqrt(Math.pow(currentX - prevX, 2) + Math.pow(currentY - prevY, 2));
        totalLineLength += segmentLength;

        if (totalLineLength > MAX_INK) {
            showNotification("Inchiostro esaurito! Il colpo si è dissolto.");
            isShooting = false;
            resetCamera();
            drawScene();
            return;
        }

        // Memorizza il punto per disegnare la scia fluida
        projectilePath.push({ x: currentX, y: currentY });

        // CONTROLLO COLLISIONI AVANZATO (Segmento-Cerchio)
        
        // 1. Controllo Ostacoli
        for (let obs of gameMap.obstacles) {
            if (engine.checkLineCircleCollision(prevX, prevY, currentX, currentY, obs.x, obs.y, obs.radius)) {
                explode(currentX, currentY);
                return;
            }
        }

        // 2. Controllo Bersaglio
        if (engine.checkLineCircleCollision(prevX, prevY, currentX, currentY, gameMap.target.x, gameMap.target.y, gameMap.target.radius)) {
            explode(currentX, currentY);
            return;
        }

        // Fuori dai confini della mappa
        if (currentX > renderer.maxX + 50) {
            isShooting = false;
            resetCamera();
            drawScene();
            return;
        }

        // Aggiorna le coordinate storiche all'interno del micro-passo
        prevX = currentX;
        prevY = currentY;
    }

    // AGGIORNAMENTO TELECAMERA (Eseguito solo una volta per frame visivo, basato sull'ultimo punto calcolato)
    let lastCalculatedY = projectilePath[projectilePath.length - 1].y;
    if (currentX > renderer.maxX - 5) renderer.cameraX = currentX - (renderer.maxX - 5);
    if (lastCalculatedY > renderer.maxY - 5) renderer.cameraY = lastCalculatedY - (renderer.maxY - 5);
    if (lastCalculatedY < renderer.minY + 5) renderer.cameraY = lastCalculatedY - (renderer.minY + 5);

    // 3. RENDER VISIVO (Disegnamo lo schermo una sola volta, dopo aver calcolato tutti i passi)
    drawScene();

    // Se il colpo è ancora attivo, richiedi il prossimo frame
    if (isShooting) {
        requestAnimationFrame(gameLoop);
    }
}

// Gestione dell'esplosione e del danno ad area (Splash Damage)
function explode(ex, ey) {
    isShooting = false;

    // Calcola distanza dal bersaglio per lo splash damage
    let distToTarget = Math.sqrt(Math.pow(gameMap.target.x - ex, 2) + Math.pow(gameMap.target.y - ey, 2));
    let splashRadius = 4.0; // Raggio dell'esplosione

    if (distToTarget <= splashRadius) {
        showNotification("Impatto! Bersaglio colpito.");
    } else {
        showNotification("Mancato!");
    }

    resetCamera();
    drawScene();
}

function resetCamera() {
    renderer.cameraX = 0;
    renderer.cameraY = 0;
}

function drawScene() {
    renderer.clear();
    renderer.drawGrid();

    // Disegna ostacoli
    for (let obs of gameMap.obstacles) {
        renderer.drawCircle(obs.x, obs.y, obs.radius, obs.color);
    }

    // Disegna Giocatore e Bersaglio
    renderer.drawCircle(gameMap.player.x, gameMap.player.y, gameMap.player.radius, gameMap.player.color);
    renderer.drawCircle(gameMap.target.x, gameMap.target.y, gameMap.target.radius, gameMap.target.color);

    
    // Disegna traiettoria
    if (projectilePath.length > 0) {
        renderer.ctx.strokeStyle = '#00ffff';
        renderer.ctx.lineWidth = 3;
        renderer.ctx.beginPath();
        
        let startPixel = renderer.mapToCanvas(projectilePath[0].x, projectilePath[0].y);
        renderer.ctx.moveTo(startPixel.px, startPixel.py);
        
        for (let i = 1; i < projectilePath.length; i++) {
            let pxCoords = renderer.mapToCanvas(projectilePath[i].x, projectilePath[i].y);
            renderer.ctx.lineTo(pxCoords.px, pxCoords.py);
        }
        renderer.ctx.stroke();
        
        let lastPoint = projectilePath[projectilePath.length - 1];
        renderer.drawCircle(lastPoint.x, lastPoint.y, 0.3, '#ffffff');
    }
}

// Gestione del tasto "Invio" sulla tastiera
document.addEventListener('keydown', (event) => {
    // Controlla se il tasto premuto è effettivamente Invio
    if (event.key === 'Enter') {

        // Se il colpo è in corso, lo fermiamo
        if (isShooting) {
            isShooting = false;
            resetCamera();
            drawScene();
            return; // Usciamo per non far partire un nuovo colpo
        }
        
        // Se l'utente sta scrivendo nell'input, togliamo il focus 
        // così da nascondere la tastiera sui dispositivi mobile o deselezionare il box
        document.getElementById('functionInput').blur();
        
        // Simula il clic sul pulsante Spara per attivare la stessa logica
        document.getElementById('fireButton').click();
    }
});

// ==========================================================================
// GESTIONE OVERLAY E MINI-GRAFICI
// ==========================================================================

// 1. Definiamo i componenti HTML all'interno di JavaScript
const helpButton = document.getElementById('helpButton');
const helpOverlay = document.getElementById('helpOverlay');
const closeOverlay = document.getElementById('closeOverlay');

// 2. Funzione per disegnare i mini piani cartesiani nell'overlay
function drawMiniGraph(canvasId, mathFunctionString, minX, maxX, minY, maxY) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    
    const toPx = (x, y) => {
        return {
            x: ((x - minX) / (maxX - minX)) * w,
            y: h - (((y - minY) / (maxY - minY)) * h)
        };
    };

    // Disegna gli Assi Cartesiani
    ctx.strokeStyle = '#2b313d';
    ctx.lineWidth = 1;
    let origin = toPx(0, 0);
    ctx.beginPath();
    ctx.moveTo(0, origin.y); ctx.lineTo(w, origin.y);
    ctx.moveTo(origin.x, 0); ctx.lineTo(origin.x, h);
    ctx.stroke();

    // Compila e Campiona con Math.js
    try {
        const compiled = math.compile(mathFunctionString);
        ctx.strokeStyle = '#4ed1c5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        let first = true;
        for (let px = 0; px < w; px++) {
            let mathX = minX + (px / w) * (maxX - minX);
            let mathY = compiled.evaluate({ x: mathX });
            
            if (typeof mathY === 'number' && !isNaN(mathY) && isFinite(mathY)) {
                let pos = toPx(mathX, mathY);
                if (first) {
                    ctx.moveTo(pos.x, pos.y);
                    first = false;
                } else {
                    ctx.lineTo(pos.x, pos.y);
                }
            }
        }
        ctx.stroke();
    } catch (e) {
        console.error("Errore nel disegno del template: " + canvasId, e);
    }
}

// 3. Funzione globale per renderizzare tutti i grafici insieme
function renderAllHelpGraphs() {
    drawMiniGraph('canvas-parabola', 'x^2 - 4', -5, 5, -5, 10);
    drawMiniGraph('canvas-sqrt', 'sqrt(x)', -2, 10, -2, 4);
    drawMiniGraph('canvas-sin', 'sin(x) * 2', -7, 7, -3, 3);
    drawMiniGraph('canvas-tan', 'tan(x)', -3, 3, -5, 5);
    drawMiniGraph('canvas-exp', 'exp(x)', -4, 3, -1, 6);
    drawMiniGraph('canvas-abs', 'abs(x)', -5, 5, -1, 6);
    drawMiniGraph('canvas-step', 'x < 0 ? -2 : 2', -5, 5, -4, 4);
    drawMiniGraph('canvas-sinc', 'sin(x) / x', -10, 10, -1, 2);
}

// 4. APERTURA: Quando l'utente clicca il tasto "?"
helpButton.addEventListener('click', () => {
    helpOverlay.classList.remove('hidden');
    renderAllHelpGraphs();
});

// 5. CHIUSURA: Quando l'utente clicca sulla "X"
closeOverlay.addEventListener('click', () => {
    helpOverlay.classList.add('hidden');
});

// 6. CHIUSURA EXTRA: Se l'utente clicca fuori dal riquadro scuro
window.addEventListener('click', (event) => {
    if (event.target === helpOverlay) {
        helpOverlay.classList.add('hidden');
    }
});

// 7. CHIUSURA EXTRA: Se l'utente preme il tasto "ESC" sulla tastiera
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !helpOverlay.classList.contains('hidden')) {
        helpOverlay.classList.add('hidden');
    }
});

// ==========================================================================
// GESTIONE OVERLAY DI NOTIFICA PERSONALIZZATO
// ==========================================================================
const notificationOverlay = document.getElementById('gameNotificationOverlay');
const notificationTitle = document.getElementById('notificationTitle');
const notificationMessage = document.getElementById('notificationMessage');
const closeNotificationButton = document.getElementById('closeNotificationButton');

// Funzione globale per mostrare un messaggio
function showNotification(title, message) {
    if (!notificationOverlay || !notificationTitle || !notificationMessage) {
        console.error("Errore: Uno degli elementi dell'overlay non è stato trovato nell'HTML!");
        return;
    }
    
    // SICUREZZA: Se message è undefined o null, mettiamo una stringa vuota
    const safeMessage = message || ""; 
    
    notificationTitle.innerText = title;
    // Usiamo safeMessage invece di message
    notificationMessage.innerHTML = safeMessage.replace(/\n/g, '<br>'); 
    notificationOverlay.classList.remove('hidden');
    
    setTimeout(() => {
        if(closeNotificationButton) closeNotificationButton.focus();
    }, 50);
}

// Funzione per chiudere la notifica
function closeNotification() {
    notificationOverlay.classList.add('hidden');
}

// Eventi di chiusura
closeNotificationButton.addEventListener('click', closeNotification);

// Chiudi anche se premi ESC o INVIO quando l'overlay è aperto
document.addEventListener('keydown', (event) => {
    if (!notificationOverlay.classList.contains('hidden')) {
        if (event.key === 'Escape' || event.key === 'Enter') {
            event.preventDefault(); // Evita che l'invio faccia sparare un altro colpo
            closeNotification();
        }
    }
});

// Avvio iniziale della scena di gioco
drawScene();