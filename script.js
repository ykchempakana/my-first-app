const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const coinCount = document.querySelector("#coin-count");
const livesDisplay = document.querySelector("#lives");
const message = document.querySelector("#message");
const restartButton = document.querySelector("#restart");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const WORLD_WIDTH = 3650;
const GRAVITY = 1750;
const MOVE_SPEED = 310;
const JUMP_SPEED = 650;

const platforms = [
  { x: 0, y: 450, width: 680, height: 110 },
  { x: 810, y: 450, width: 580, height: 110 },
  { x: 1510, y: 450, width: 680, height: 110 },
  { x: 2320, y: 450, width: 600, height: 110 },
  { x: 3050, y: 450, width: 600, height: 110 },
  { x: 250, y: 355, width: 155, height: 20 },
  { x: 520, y: 300, width: 145, height: 20 },
  { x: 900, y: 355, width: 180, height: 20 },
  { x: 1190, y: 300, width: 155, height: 20 },
  { x: 1630, y: 350, width: 175, height: 20 },
  { x: 1920, y: 295, width: 155, height: 20 },
  { x: 2420, y: 355, width: 170, height: 20 },
  { x: 2700, y: 300, width: 155, height: 20 },
  { x: 3160, y: 355, width: 180, height: 20 },
];

const spikes = [
  { x: 440, y: 420, width: 60, height: 30 },
  { x: 1000, y: 420, width: 60, height: 30 },
  { x: 1770, y: 420, width: 90, height: 30 },
  { x: 2490, y: 420, width: 60, height: 30 },
  { x: 3240, y: 420, width: 60, height: 30 },
];

const coinPositions = [
  [300, 315], [560, 260], [625, 260], [950, 315], [1240, 260],
  [1675, 310], [1965, 255], [2465, 315], [2745, 260], [3210, 315],
  [3370, 390], [3440, 390],
];

const input = { left: false, right: false, jumpPressed: false };
let player;
let coins;
let score;
let lives;
let cameraX;
let elapsed = 0;
let previousTime = 0;
let gameState = "playing";

function resetGame() {
  player = { x: 72, y: 408, width: 32, height: 42, vx: 0, vy: 0, grounded: false };
  coins = coinPositions.map(([x, y]) => ({ x, y, collected: false }));
  score = 0;
  lives = 3;
  cameraX = 0;
  gameState = "playing";
  input.jumpPressed = false;
  message.textContent = "コインを集めて、旗のあるゴールへ！";
  updateHud();
}

function updateHud() {
  coinCount.textContent = String(score);
  livesDisplay.textContent = lives ? "♥ ".repeat(lives).trim() : "—";
}

function respawn() {
  lives -= 1;
  if (lives <= 0) {
    lives = 0;
    gameState = "gameover";
    message.textContent = "ライフがなくなりました。もう一度挑戦しよう！";
  } else {
    player.x = 72;
    player.y = 408;
    player.vx = 0;
    player.vy = 0;
    message.textContent = "大丈夫、もう一度進もう！";
  }
  updateHud();
}

function overlaps(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

function update(delta) {
  if (gameState !== "playing") return;

  player.vx = (Number(input.right) - Number(input.left)) * MOVE_SPEED;
  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x + player.vx * delta));

  if (input.jumpPressed && player.grounded) {
    player.vy = -JUMP_SPEED;
    player.grounded = false;
  }
  input.jumpPressed = false;

  const previousBottom = player.y + player.height;
  player.vy += GRAVITY * delta;
  player.y += player.vy * delta;
  player.grounded = false;

  if (player.vy >= 0) {
    for (const platform of platforms) {
      const crossesTop = previousBottom <= platform.y && player.y + player.height >= platform.y;
      const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      if (crossesTop && overlapsX) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
      }
    }
  }

  if (player.y > HEIGHT + 80) {
    respawn();
    return;
  }

  const playerBox = { x: player.x + 4, y: player.y + 4, width: player.width - 8, height: player.height - 5 };
  for (const spike of spikes) {
    if (overlaps(playerBox, spike)) {
      respawn();
      return;
    }
  }

  for (const coin of coins) {
    const bob = Math.sin(elapsed * 4 + coin.x) * 5;
    if (!coin.collected && overlaps(playerBox, { x: coin.x - 12, y: coin.y + bob - 12, width: 24, height: 24 })) {
      coin.collected = true;
      score += 1;
      updateHud();
    }
  }

  cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH * 0.32));
  if (player.x > 3450) {
    gameState = "won";
    message.textContent = `ゴール！ ${score} 枚のコインを集めました。`;
  }
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#8dd8ef");
  sky.addColorStop(1, "#e2f8f3");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  for (let i = 0; i < 7; i += 1) {
    const x = ((i * 205 - cameraX * 0.16) % (WIDTH + 180) + WIDTH + 180) % (WIDTH + 180) - 90;
    const y = 70 + (i % 3) * 54;
    ctx.beginPath();
    ctx.ellipse(x, y, 35, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 24, y - 7, 24, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 49, y, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#b6e8d6";
  drawHills(0.18, 360, 105);
  ctx.fillStyle = "#91d7bc";
  drawHills(0.32, 410, 80);
}

function drawHills(speed, baseY, height) {
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = -80; x <= WIDTH + 100; x += 8) {
    const worldX = x + cameraX * speed;
    const y = baseY - Math.sin(worldX * 0.003) * height * 0.55 -
      Math.cos(worldX * 0.006) * height * 0.2;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawPlatforms() {
  for (const platform of platforms) {
    ctx.fillStyle = "#b98254";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = "#65bd79";
    ctx.fillRect(platform.x, platform.y, platform.width, 9);
    ctx.fillStyle = "rgba(255, 255, 255, 0.17)";
    for (let x = platform.x + 14; x < platform.x + platform.width; x += 36) {
      ctx.fillRect(x, platform.y + 21, 12, 4);
    }
  }
}

function drawSpikes() {
  for (const spike of spikes) {
    const teeth = Math.max(2, Math.floor(spike.width / 20));
    const toothWidth = spike.width / teeth;
    ctx.fillStyle = "#f47768";
    ctx.beginPath();
    ctx.moveTo(spike.x, spike.y + spike.height);
    for (let i = 0; i < teeth; i += 1) {
      ctx.lineTo(spike.x + i * toothWidth + toothWidth / 2, spike.y);
      ctx.lineTo(spike.x + (i + 1) * toothWidth, spike.y + spike.height);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#df645d";
    ctx.fillRect(spike.x, spike.y + spike.height - 3, spike.width, 4);
  }
}

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) continue;
    const y = coin.y + Math.sin(elapsed * 4 + coin.x) * 5;
    ctx.fillStyle = "#f8b840";
    ctx.beginPath();
    ctx.ellipse(coin.x, y, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffdf80";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(coin.x, y, 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawGoal() {
  ctx.fillStyle = "#587587";
  ctx.fillRect(3484, 338, 7, 112);
  ctx.fillStyle = "#f07867";
  ctx.beginPath();
  ctx.moveTo(3491, 342);
  ctx.lineTo(3540, 358);
  ctx.lineTo(3491, 375);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(3487, 337, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer() {
  const x = player.x;
  const y = player.y;
  const running = Math.abs(player.vx) > 0;
  const step = running && player.grounded ? Math.sin(elapsed * 18) * 3 : 0;

  ctx.fillStyle = "rgba(40, 78, 82, 0.16)";
  ctx.beginPath();
  ctx.ellipse(x + 16, y + 42, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#315c75";
  ctx.fillRect(x + 6, y + 24, 9, 16 - step);
  ctx.fillRect(x + 18, y + 24, 9, 16 + step);
  ctx.fillStyle = "#f1a45e";
  ctx.fillRect(x + 5, y + 37 - step, 12, 5);
  ctx.fillRect(x + 17, y + 37 + step, 12, 5);

  ctx.fillStyle = "#ee8669";
  ctx.fillRect(x + 3, y + 13, 27, 16);
  ctx.fillStyle = "#f6c27a";
  ctx.fillRect(x + 8, y + 1, 20, 20);
  ctx.fillStyle = "#4d7790";
  ctx.fillRect(x + 6, y, 25, 8);
  ctx.fillRect(x + 7, y + 4, 6, 8);

  const eyeX = player.vx < 0 ? x + 11 : x + 22;
  ctx.fillStyle = "#274454";
  ctx.fillRect(eyeX, y + 9, 3, 4);
}

function drawEndOverlay() {
  if (gameState === "playing") return;
  ctx.fillStyle = "rgba(24, 53, 69, 0.58)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.font = "800 42px 'DM Sans', 'Noto Sans JP', sans-serif";
  ctx.fillText(gameState === "won" ? "STAGE CLEAR!" : "GAME OVER", WIDTH / 2, HEIGHT / 2 - 12);
  ctx.font = "600 17px 'DM Sans', 'Noto Sans JP', sans-serif";
  ctx.fillText("「最初から」ボタンでもう一度遊べます", WIDTH / 2, HEIGHT / 2 + 28);
}

function draw() {
  drawBackground();
  ctx.save();
  ctx.translate(-cameraX, 0);
  drawPlatforms();
  drawSpikes();
  drawCoins();
  drawGoal();
  drawPlayer();
  ctx.restore();
  drawEndOverlay();
}

function frame(timestamp) {
  const delta = Math.min((timestamp - previousTime) / 1000 || 0, 0.033);
  previousTime = timestamp;
  elapsed += delta;
  update(delta);
  draw();
  requestAnimationFrame(frame);
}

function setKey(event, pressed) {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) event.preventDefault();
  if (key === "arrowleft" || key === "a") input.left = pressed;
  if (key === "arrowright" || key === "d") input.right = pressed;
  if ((key === "arrowup" || key === "w" || key === " ") && pressed && !event.repeat) {
    input.jumpPressed = true;
  }
}

window.addEventListener("keydown", (event) => setKey(event, true));
window.addEventListener("keyup", (event) => setKey(event, false));
window.addEventListener("blur", () => {
  input.left = false;
  input.right = false;
});

document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    if (control === "jump") input.jumpPressed = true;
    else input[control] = true;
  });
  const release = () => {
    if (control !== "jump") input[control] = false;
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

restartButton.addEventListener("click", resetGame);
resetGame();
requestAnimationFrame(frame);
