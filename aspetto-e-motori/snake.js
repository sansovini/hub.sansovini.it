/* piccolo e semplice gioco snake da usare nelle mie pagine per fornire un simpatico e ludico ristoro agli usufruitori del servizio*/

//  i suoni beep
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, duration, vol) {
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + duration,
    );
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

// motore del gioco
const board = document.getElementById("game-board");
const scoreEl = document.getElementById("score");
const width = 40,
  height = 12;
let snake, food, dir, score, gameActive;

function resetGame() {
  snake = [{ x: 20, y: 6 }];
  food = { x: 5, y: 5 };
  dir = { x: 0, y: 0 };
  score = 0;
  scoreEl.innerText = score;
  gameActive = true;
  draw();
}

function draw() {
  let output = "";
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x === snake[0].x && y === snake[0].y) output += "O";
      else if (snake.some((s, i) => i !== 0 && s.x === x && s.y === y))
        output += "o";
      else if (x === food.x && y === food.y) output += "X";
      else output += " ";
    }
    if (y < height - 1) output += "\n";
  }
  board.innerText = output;
}

window.addEventListener("keydown", (e) => {
  if (audioCtx.state === "suspended") audioCtx.resume();
  let moved = false;
  if (e.key === "ArrowUp" && dir.y === 0) {
    dir = { x: 0, y: -1 };
    moved = true;
  }
  if (e.key === "ArrowDown" && dir.y === 0) {
    dir = { x: 0, y: 1 };
    moved = true;
  }
  if (e.key === "ArrowLeft" && dir.x === 0) {
    dir = { x: -1, y: 0 };
    moved = true;
  }
  if (e.key === "ArrowRight" && dir.x === 0) {
    dir = { x: 1, y: 0 };
    moved = true;
  }
  if (moved) {
    e.preventDefault();
    playTone(150, 0.05, 0.02);
  }
});

function update() {
  if (!gameActive || (dir.x === 0 && dir.y === 0)) return;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  if (
    head.x < 0 ||
    head.x >= width ||
    head.y < 0 ||
    head.y >= height ||
    snake.some((s) => s.x === head.x && s.y === head.y)
  ) {
    gameActive = false;
    playTone(80, 0.5, 0.05);
    board.innerHTML =
      "<BR><CENTER><BLINK>!!! CRANIO ROTTO !!!</BLINK><BR>HAI_PERSO</CENTER>";
    setTimeout(resetGame, 2000);
    return;
  }
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.innerText = score;
    playTone(880, 0.1, 0.01);
    food = {
      x: Math.floor(Math.random() * width),
      y: Math.floor(Math.random() * height),
    };
  } else {
    snake.pop();
  }
  draw();
}
resetGame();
setInterval(update, 100);
