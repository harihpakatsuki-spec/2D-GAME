"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const statusDot = document.querySelector("#status-dot");
const messageElement = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const resetButton = document.querySelector("#reset-button");

const TARGET_COUNT = 5;
const PLAYER_RADIUS = 13;
const PLAYER_SPEED = 220;
const keysDown = new Set();
const directions = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right"
};
const heldDirections = new Set();

const state = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  lastFrame: 0,
  elapsed: 0,
  mode: "ready",
  score: 0,
  player: { x: 0, y: 0 },
  motes: [],
  stars: []
};

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  state.width = Math.max(1, bounds.width);
  state.height = Math.max(1, bounds.height);
  state.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.width * state.pixelRatio);
  canvas.height = Math.round(state.height * state.pixelRatio);
  context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
  createBackgroundStars();

  if (!state.player.x || !state.player.y) {
    state.player.x = state.width / 2;
    state.player.y = state.height / 2;
  } else {
    state.player.x = clamp(state.player.x, PLAYER_RADIUS, state.width - PLAYER_RADIUS);
    state.player.y = clamp(state.player.y, PLAYER_RADIUS, state.height - PLAYER_RADIUS);
  }
  if (state.motes.length) placeMotes(state.motes);
  draw();
}

function createBackgroundStars() {
  const count = Math.max(35, Math.floor((state.width * state.height) / 6500));
  state.stars = Array.from({ length: count }, () => ({
    x: Math.random() * state.width,
    y: Math.random() * state.height,
    radius: Math.random() * 1.15 + 0.25,
    phase: Math.random() * Math.PI * 2
  }));
}

function createMotes(count) {
  return Array.from({ length: count }, () => ({
    x: 0,
    y: 0,
    phase: Math.random() * Math.PI * 2
  }));
}

function placeMotes(motes) {
  const margin = 30;
  motes.forEach((mote) => {
    mote.x = margin + Math.random() * Math.max(1, state.width - margin * 2);
    mote.y = margin + Math.random() * Math.max(1, state.height - margin * 2);
  });
}

function startGame() {
  if (state.mode === "playing") {
    pauseGame();
    return;
  }
  if (state.mode === "paused") {
    state.mode = "playing";
    setStatus("Exploring", true);
    setMessage("The light is drifting. Follow its glimmer.");
    startButton.innerHTML = 'Pause study <span aria-hidden="true">Ⅱ</span>';
    return;
  }

  state.mode = "playing";
  state.score = 0;
  state.elapsed = 0;
  state.player.x = state.width / 2;
  state.player.y = state.height / 2;
  state.motes = createMotes(TARGET_COUNT);
  placeMotes(state.motes);
  updateScore();
  setStatus("Exploring", true);
  setMessage("The light is drifting. Follow its glimmer.");
  startButton.innerHTML = 'Pause study <span aria-hidden="true">Ⅱ</span>';
  draw();
}

function pauseGame() {
  if (state.mode !== "playing") return;
  state.mode = "paused";
  setStatus("Paused", false);
  setMessage("Study paused. Your starlight is safe.");
  startButton.innerHTML = 'Resume study <span aria-hidden="true">↗</span>';
}

function resetGame() {
  state.mode = "ready";
  state.score = 0;
  state.elapsed = 0;
  state.motes = [];
  state.player.x = state.width / 2;
  state.player.y = state.height / 2;
  keysDown.clear();
  heldDirections.clear();
  updateScore();
  setStatus("Ready", false);
  setMessage("The observatory is quiet. Ready when you are.");
  startButton.innerHTML = 'Begin study <span aria-hidden="true">↗</span>';
  draw();
}

function finishGame() {
  state.mode = "complete";
  setStatus("Complete", true);
  setMessage("A beautiful catch. The observatory thanks you for your notes.");
  startButton.innerHTML = 'Study again <span aria-hidden="true">↗</span>';
}

function updateScore() {
  scoreElement.textContent = String(state.score);
}

function setStatus(label, isActive) {
  statusElement.textContent = label;
  statusDot.classList.toggle("is-live", isActive);
}

function setMessage(message) {
  messageElement.textContent = message;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function movePlayer(deltaTime) {
  let x = 0;
  let y = 0;
  if (keysDown.has("ArrowLeft") || keysDown.has("KeyA") || heldDirections.has("left")) x -= 1;
  if (keysDown.has("ArrowRight") || keysDown.has("KeyD") || heldDirections.has("right")) x += 1;
  if (keysDown.has("ArrowUp") || keysDown.has("KeyW") || heldDirections.has("up")) y -= 1;
  if (keysDown.has("ArrowDown") || keysDown.has("KeyS") || heldDirections.has("down")) y += 1;
  if (!x && !y) return;

  const length = Math.hypot(x, y);
  state.player.x += (x / length) * PLAYER_SPEED * deltaTime;
  state.player.y += (y / length) * PLAYER_SPEED * deltaTime;
  state.player.x = clamp(state.player.x, PLAYER_RADIUS, state.width - PLAYER_RADIUS);
  state.player.y = clamp(state.player.y, PLAYER_RADIUS, state.height - PLAYER_RADIUS);
}

function collectMotes() {
  state.motes = state.motes.filter((mote) => {
    const distance = Math.hypot(state.player.x - mote.x, state.player.y - mote.y);
    if (distance > PLAYER_RADIUS + 9) return true;

    state.score += 1;
    updateScore();
    if (state.score === TARGET_COUNT) {
      finishGame();
    } else {
      const notes = ["A mote recorded.", "Lovely. Keep following the glow.", "The field is opening up."];
      setMessage(notes[Math.min(state.score - 1, notes.length - 1)]);
    }
    return false;
  });
}

function update(deltaTime) {
  if (state.mode !== "playing") return;
  state.elapsed += deltaTime;
  movePlayer(deltaTime);
  collectMotes();
}

function drawBackground() {
  const gradient = context.createLinearGradient(0, 0, state.width, state.height);
  gradient.addColorStop(0, "#171b2c");
  gradient.addColorStop(1, "#101522");
  context.fillStyle = gradient;
  context.fillRect(0, 0, state.width, state.height);

  context.save();
  context.strokeStyle = "rgba(181, 177, 220, 0.045)";
  context.lineWidth = 1;
  const gridSize = 42;
  for (let x = gridSize; x < state.width; x += gridSize) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, state.height);
    context.stroke();
  }
  for (let y = gridSize; y < state.height; y += gridSize) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(state.width, y);
    context.stroke();
  }
  context.restore();

  state.stars.forEach((star) => {
    const shimmer = 0.32 + (Math.sin(state.elapsed * 1.2 + star.phase) + 1) * 0.18;
    context.fillStyle = `rgba(218, 218, 255, ${shimmer})`;
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  });
}

function drawOrbit() {
  context.save();
  context.strokeStyle = "rgba(193, 168, 255, 0.16)";
  context.lineWidth = 1;
  context.setLineDash([3, 8]);
  context.beginPath();
  context.ellipse(state.width / 2, state.height / 2, state.width * 0.29, state.height * 0.29, -0.22, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawMote(mote) {
  const pulse = 1 + Math.sin(state.elapsed * 3 + mote.phase) * 0.14;
  const radius = 6 * pulse;
  context.save();
  context.shadowColor = "#a7e7ce";
  context.shadowBlur = 20;
  context.fillStyle = "#baf5dc";
  context.beginPath();
  context.arc(mote.x, mote.y, radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(186, 245, 220, 0.5)";
  context.lineWidth = 1;
  context.beginPath();
  context.arc(mote.x, mote.y, radius + 6, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawPlayer() {
  const { x, y } = state.player;
  const bob = state.mode === "playing" ? Math.sin(state.elapsed * 5) * 1.5 : 0;
  context.save();
  context.translate(x, y + bob);

  context.strokeStyle = "rgba(193, 168, 255, 0.78)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(0, 7);
  context.quadraticCurveTo(8, 14, 2, 22);
  context.stroke();

  context.shadowColor = "rgba(193, 168, 255, 0.75)";
  context.shadowBlur = 16;
  context.fillStyle = "#c8b3ff";
  context.beginPath();
  context.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  context.fillStyle = "#8370bd";
  context.beginPath();
  context.ellipse(0, 0, 4, 10, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(239, 232, 255, 0.72)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-7, -6);
  context.quadraticCurveTo(0, -2, 7, -6);
  context.moveTo(-8, 1);
  context.quadraticCurveTo(0, 5, 8, 1);
  context.stroke();
  context.restore();
}

function drawOverlay() {
  if (state.mode === "playing") return;
  context.save();
  context.textAlign = "center";
  if (state.mode === "ready" || state.mode === "complete") {
    context.fillStyle = "rgba(16, 18, 31, 0.18)";
    context.fillRect(0, 0, state.width, state.height);
    context.fillStyle = "#e9e3ff";
    context.font = "600 15px Manrope, sans-serif";
    context.fillText(state.mode === "complete" ? "FIELD STUDY COMPLETE" : "THE NIGHT SKY IS YOURS", state.width / 2, state.height / 2 + 54);
    context.fillStyle = "rgba(219, 216, 236, 0.65)";
    context.font = "11px 'DM Sans', sans-serif";
    context.fillText("Collect five motes of starlight", state.width / 2, state.height / 2 + 73);
  } else if (state.mode === "paused") {
    context.fillStyle = "rgba(16, 18, 31, 0.38)";
    context.fillRect(0, 0, state.width, state.height);
    context.fillStyle = "#e9e3ff";
    context.font = "600 16px Manrope, sans-serif";
    context.fillText("STUDY PAUSED", state.width / 2, state.height / 2);
  }
  context.restore();
}

function draw() {
  if (!state.width || !state.height) return;
  drawBackground();
  drawOrbit();
  state.motes.forEach(drawMote);
  drawPlayer();
  drawOverlay();
}

function frame(timestamp) {
  const deltaTime = state.lastFrame ? Math.min((timestamp - state.lastFrame) / 1000, 0.04) : 0;
  state.lastFrame = timestamp;
  update(deltaTime);
  draw();
  requestAnimationFrame(frame);
}

function handleKeyDown(event) {
  if (directions[event.code]) {
    event.preventDefault();
    keysDown.add(event.code);
  }
  if (event.code === "Space" && !event.repeat) {
    event.preventDefault();
    startGame();
  }
  if (event.code === "Escape") pauseGame();
}

function handleKeyUp(event) {
  keysDown.delete(event.code);
}

function bindDirectionButtons() {
  document.querySelectorAll(".direction-button").forEach((button) => {
    const direction = button.dataset.direction;
    const release = () => {
      heldDirections.delete(direction);
      button.classList.remove("is-pressed");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      heldDirections.add(direction);
      button.classList.add("is-pressed");
      button.setPointerCapture(event.pointerId);
      if (state.mode === "ready") startGame();
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });
}

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  keysDown.clear();
  heldDirections.clear();
  if (state.mode === "playing") pauseGame();
});
window.addEventListener("resize", resizeCanvas);
bindDirectionButtons();
resizeCanvas();
requestAnimationFrame(frame);