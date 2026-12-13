class Renderer {
    constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    
    this.minX = -20; this.maxX = 20;
    this.minY = -15; this.maxY = 15;
    
    this.scaleX = this.width / (this.maxX - this.minX);
    this.scaleY = this.height / (this.maxY - this.minY);

    // Nuove variabili per lo spostamento della telecamera
    this.cameraX = 0;
    this.cameraY = 0;
    }

    // Applica l'offset della telecamera alle coordinate prima di disegnarle
    mapToCanvas(x, y) {
    let shiftedX = x - this.cameraX;
    let shiftedY = y - this.cameraY;
    return {
        px: (shiftedX - this.minX) * this.scaleX,
        py: this.height - ((shiftedY - this.minY) * this.scaleY)
    };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

   drawGrid() {
    this.ctx.strokeStyle = '#333';
    this.ctx.lineWidth = 1;

    // Calcoliamo quanti quadretti extra aggiungere a destra, sinistra, sopra e sotto
    // basandoci sulla posizione attuale della telecamera (cameraX e cameraY)
    let extraX = Math.floor(this.cameraX);
    let extraY = Math.floor(this.cameraY);

    // Disegna griglia verticale (estesa dinamicamente con extraX)
    for(let x = this.minX + extraX - 10; x <= this.maxX + extraX + 10; x++) {
        let pos = this.mapToCanvas(x, 0);
        this.ctx.beginPath();
        this.ctx.moveTo(pos.px, 0);
        this.ctx.lineTo(pos.px, this.height);
        this.ctx.stroke();
    }

    // Disegna griglia orizzontale (estesa dinamicamente con extraY)
    for(let y = this.minY + extraY - 10; y <= this.maxY + extraY + 10; y++) {
        let pos = this.mapToCanvas(0, y);
        this.ctx.beginPath();
        this.ctx.moveTo(0, pos.py);
        this.ctx.lineTo(this.width, pos.py);
        this.ctx.stroke();
    }

    // Assi principali
    this.ctx.strokeStyle = '#777';
    this.ctx.lineWidth = 2;
    let origin = this.mapToCanvas(0, 0);
    
    this.ctx.beginPath();
    this.ctx.moveTo(origin.px, 0);
    this.ctx.lineTo(origin.px, this.height);
    this.ctx.moveTo(0, origin.py);
    this.ctx.lineTo(this.width, origin.py);
    this.ctx.stroke();
}

drawCircle(x, y, radius, color) {
    let pos = this.mapToCanvas(x, y);
    let radiusPx = radius * this.scaleX; // Raggio scalato
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(pos.px, pos.py, radiusPx, 0, Math.PI * 2);
    this.ctx.fill();
}

}