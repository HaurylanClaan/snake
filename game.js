const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startButton = document.getElementById("startButton");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const colors = {
  background: "#0c1b16",
  grid: "rgba(131, 187, 161, 0.055)",
  snake: "#79e6ad",
  snakeHead: "#a2f2c7",
  fruit: "#ff7b72"
};

let snake;
let fruit;
let direction;
let queuedDirection;
let score;
let best = Number(localStorage.getItem("snakeBest") || 0);
let running = false;
let timer = null;

bestEl.textContent = best;

function resetGame(initialDirection) {
  const middle = Math.floor(tileCount / 2);
  snake = [
    { x: middle, y: middle },
    { x: middle - 1, y: middle },
    { x: middle - 2, y: middle }
  ];
  const startDirection = initialDirection || { x: 1, y: 0 };
  direction = startDirection;
  queuedDirection = startDirection;
  score = 0;
  scoreEl.textContent = "0";
  placeFruit();
  draw();
}

function placeFruit() {
  do {
    fruit = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some((part) => part.x === fruit.x && part.y === fruit.y));
}

function startGame(initialDirection) {
  resetGame(initialDirection);
  running = true;
  overlay.classList.add("hidden");
  clearInterval(timer);
  timer = setInterval(tick, 105);
}

function endGame() {
  running = false;
  clearInterval(timer);
  if (score > best) {
    best = score;
    localStorage.setItem("snakeBest", String(best));
    bestEl.textContent = best;
  }
  overlayTitle.textContent = "Fim de jogo";
  overlayText.textContent = `Você fez ${score} ponto${score === 1 ? "" : "s"}`;
  startButton.textContent = "Jogar novamente";
  overlay.classList.remove("hidden");
}

function tick() {
  direction = queuedDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  if (
    head.x < 0 || head.x >= tileCount ||
    head.y < 0 || head.y >= tileCount ||
    snake.some((part) => part.x === head.x && part.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);
  if (head.x === fruit.x && head.y === fruit.y) {
    score++;
    scoreEl.textContent = score;
    placeFruit();
  } else {
    snake.pop();
  }
  draw();
}

function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function draw() {
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  for (let i = 1; i < tileCount; i++) {
    const pos = i * gridSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }

  ctx.shadowColor = "rgba(255, 123, 114, 0.45)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = colors.fruit;
  const fruitPadding = 5;
  roundedRect(
    fruit.x * gridSize + fruitPadding,
    fruit.y * gridSize + fruitPadding,
    gridSize - fruitPadding * 2,
    gridSize - fruitPadding * 2,
    7
  );

  ctx.shadowColor = "rgba(121, 230, 173, 0.28)";
  ctx.shadowBlur = 8;
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? colors.snakeHead : colors.snake;
    const inset = index === 0 ? 2 : 3;
    roundedRect(
      part.x * gridSize + inset,
      part.y * gridSize + inset,
      gridSize - inset * 2,
      gridSize - inset * 2,
      index === 0 ? 7 : 6
    );
  });
  ctx.shadowBlur = 0;

  if (snake[0]) {
    const head = snake[0];
    ctx.fillStyle = "#17372a";
    const cx = head.x * gridSize + gridSize / 2;
    const cy = head.y * gridSize + gridSize / 2;
    const perpendicularX = -direction.y;
    const perpendicularY = direction.x;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(
        cx + direction.x * 5 + perpendicularX * side * 4,
        cy + direction.y * 5 + perpendicularY * side * 4,
        1.7,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
}

function setDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const next = directions[name];
  if (!next) return;
  if (!running) {
    startGame(next);
    return;
  }
  if (next.x + direction.x === 0 && next.y + direction.y === 0) return;
  queuedDirection = next;
}

const keyDirections = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right"
};

document.addEventListener("keydown", (event) => {
  const name = keyDirections[event.key];
  if (name) {
    event.preventDefault();
    setDirection(name);
  }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.prevent();
    setDirection(button.dataset.direction);
  });
});

startButton.addEventListener("click", () => startGame());
resetGame();
