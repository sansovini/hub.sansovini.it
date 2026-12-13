// ==========================================
// === CONFIGURAZIONE OPACITÀ SFONDO ========
// ==========================================

const MATRIX_OPACITY = 0.5;                   // MODIFICA QUI opacita/dissolvenza (0.1 = invisibile, 1.0 = solido)

// ==========================================
// ==========================================


/* ---  pioggia --- */
(function() {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');

    // Applica l'opacità definita nello style
    canvas.style.opacity = MATRIX_OPACITY;

    // Adatta alle dimensioni della finestra
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const charArray = chars.split("");

    const fontSize = 16;
    let columns = canvas.width / fontSize; 
    let drops = [];

    // Inizializza le gocce
    for (let x = 0; x < columns; x++) {
        drops[x] = 1;
    }

    function drawMatrix() {
        // Effetto scia: riempiamo con nero molto trasparente
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#0F0"; // Colore testo verde
        ctx.font = fontSize + "px monospace";

        for (let i = 0; i < drops.length; i++) {
            const text = charArray[Math.floor(Math.random() * charArray.length)];
            
            // Colore bianco casuale in alcune lettere
            if (Math.random() > 0.97) {
                 ctx.fillStyle = "#FFF"; 
            } else {
                 ctx.fillStyle = "#0F0";
            }
            
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            
            // Reset colore a verde per il prossimo carattere
            ctx.fillStyle = "#0F0";

            // Reset goccia quando esce dallo schermo
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    // Gestione ridimensionamento
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        columns = canvas.width / fontSize;
        drops = [];
        for (let x = 0; x < columns; x++) {
            drops[x] = 1;
        }
    });

    setInterval(drawMatrix, 33); //  FPS
})();
