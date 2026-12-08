"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const canvasWrapElement = document.querySelector(".canvas-wrap");
const gameInterfaceElement = document.querySelector("#game-interface");
const mainMenuElement = document.querySelector("#main-menu");
const menuPlayButton = document.querySelector("#menu-play-button");
const menuSelectedLevelElement = document.querySelector("#menu-selected-level");
const menuPanelsElement = document.querySelector("#menu-panels");
const menuPanelButtons = [...document.querySelectorAll("[data-menu-panel]")];
const menuPanels = [...document.querySelectorAll(".menu-panel")];
const menuLevelButtons = [...document.querySelectorAll("[data-menu-level]")];
const menuLevelStatusElements = [...document.querySelectorAll("[data-menu-level-status]")];
const menuBackButtons = [...document.querySelectorAll("[data-menu-back]")];
const openMainMenuButton = document.querySelector("#open-main-menu-button");
const scoreElement = document.querySelector("#score");
const studyPointsElement = document.querySelector("#study-points");
const levelNumberElement = document.querySelector("#level-number");
const levelNameElement = document.querySelector("#level-name");
const levelGuideElement = document.querySelector("#level-guide");
const fieldNoteNumberElement = document.querySelector("#field-note-number");
const moveBudgetItemElement = document.querySelector("#move-budget-item");
const moveBudgetElement = document.querySelector("#move-budget");
const patternProgressElement = document.querySelector("#pattern-progress");
const remainingBobbinsElement = document.querySelector("#remaining-bobbins");
const objectiveProgressElement = document.querySelector("#objective-progress");
const objectiveProgressFillElement = document.querySelector("#objective-progress-fill");
const objectiveProgressTextElement = document.querySelector("#objective-progress-text");
const levelTimerElement = document.querySelector("#level-timer");
const penumbraNoticeElement = document.querySelector("#penumbra-notice");
const hazardIndicatorElement = document.querySelector("#hazard-indicator");
const hazardStatusElement = document.querySelector("#hazard-status");
const selectionTitleElement = document.querySelector("#selection-title");
const selectionStateElement = document.querySelector("#selection-state");
const selectedIdElement = document.querySelector("#selected-id");
const selectedChargeElement = document.querySelector("#selected-charge");
const selectedCurrentElement = document.querySelector("#selected-current");
const selectedTargetElement = document.querySelector("#selected-target");
const statusElement = document.querySelector("#status");
const statusDot = document.querySelector("#status-dot");
const messageElement = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const resetButton = document.querySelector("#reset-button");
const stitchButton = document.querySelector("#stitch-button");
const audioMuteButton = document.querySelector("#audio-mute-button");
const audioVolumeSlider = document.querySelector("#audio-volume");
const audioVolumeValue = document.querySelector("#audio-volume-value");
const menuAudioMuteButton = document.querySelector("#menu-audio-mute-button");
const menuAudioVolumeSlider = document.querySelector("#menu-audio-volume");
const menuAudioVolumeValue = document.querySelector("#menu-audio-volume-value");
const audioMuteButtons = [audioMuteButton, menuAudioMuteButton];
const audioVolumeSliders = [audioVolumeSlider, menuAudioVolumeSlider];
const audioVolumeValues = [audioVolumeValue, menuAudioVolumeValue];
const resultOverlayElement = document.querySelector("#result-overlay");
const resultKickerElement = document.querySelector("#result-kicker");
const resultTitleElement = document.querySelector("#result-title");
const resultMessageElement = document.querySelector("#result-message");
const resultTimeElement = document.querySelector("#result-time");
const resultSpoolElement = document.querySelector("#result-spool");
const resultSeamsElement = document.querySelector("#result-seams");
const resultMotesElement = document.querySelector("#result-motes");
const resultScoreElement = document.querySelector("#result-score");
const resultStarsElement = document.querySelector("#result-stars");
const resultBestScoreElement = document.querySelector("#result-best-score");
const resultInvalidMovesElement = document.querySelector("#result-invalid-moves");
const resultScoreBreakdownElement = document.querySelector("#result-score-breakdown");
const nextLevelNoteElement = document.querySelector("#next-level-note");
const nextLevelButton = document.querySelector("#next-level-button");
const resultRestartButton = document.querySelector("#result-restart-button");

// Core game tuning, level definitions, and state.
const TARGET_COUNT = 5;
const PROGRESS_STORAGE_KEY = "umbra-penumbra-observatory-progress-v1";
const SEAM_POINT_REWARD = 500;
const TIME_POINT_REWARD = 10;
const CLEAN_RUN_BONUS = 300;
const INVALID_MOVE_PENALTY = 50;
const MAX_STARS = 3;
const STAR_THRESHOLDS = [0.65, 0.85];
const PENUMBRA_POST_TUTORIAL_GRACE = 12;
const PENUMBRA_CYCLE_DURATION = 18;
const PENUMBRA_WARNING_DURATION = 3;
const PENUMBRA_SWEEP_DURATION = 6;
const PENUMBRA_BAND_WIDTH = 0.14;
const PENUMBRA_STUN_DURATION = 1.5;
const PLAYER_RADIUS = 13;
const PLAYER_SPEED = 220;
const MAX_FRAME_DELTA = 0.25;
const MAX_SIMULATION_STEP = 1 / 60;
const MAX_PARTICLES = 240;
const LOGICAL_WIDTH = 720;
const LOGICAL_HEIGHT = 450;
const GAME_STATES = Object.freeze({
  MENU: "menu",
  TUTORIAL: "tutorial",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETED: "level-completed",
  GAME_OVER: "game-over",
  FINAL_VICTORY: "final-victory"
});
const GAME_STATE_TRANSITIONS = {
  [GAME_STATES.MENU]: [GAME_STATES.TUTORIAL, GAME_STATES.PLAYING],
  [GAME_STATES.TUTORIAL]: [GAME_STATES.PAUSED, GAME_STATES.LEVEL_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.FINAL_VICTORY, GAME_STATES.MENU],
  [GAME_STATES.PLAYING]: [GAME_STATES.PAUSED, GAME_STATES.LEVEL_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.FINAL_VICTORY, GAME_STATES.MENU],
  [GAME_STATES.PAUSED]: [GAME_STATES.TUTORIAL, GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.LEVEL_COMPLETED]: [GAME_STATES.MENU],
  [GAME_STATES.GAME_OVER]: [GAME_STATES.MENU],
  [GAME_STATES.FINAL_VICTORY]: [GAME_STATES.MENU]
};
const BOBBIN_RAILS = [1, 2];
const BOBBIN_TRACK_POSITIONS = [0.16, 0.28, 0.4, 0.5, 0.6, 0.72, 0.84];
const LEVELS = [
  {
    name: "Tutorial room",
    duration: 180,
    moveLimit: null,
    hazardDelay: PENUMBRA_POST_TUTORIAL_GRACE,
    hazardAfterTutorial: true,
    splitAt: null,
    trackPositions: BOBBIN_TRACK_POSITIONS,
    bobbins: [
      { rail: 1, x: 0.28, charge: 1, targetRail: 2, targetX: 0.4 },
      { rail: 1, x: 0.72, charge: -1, targetRail: 1, targetX: 0.4 }
    ]
  },
  {
    name: "Split-lane challenge",
    duration: 75,
    moveLimit: 10,
    hazardDelay: 6,
    hazardAfterTutorial: false,
    hazardSchedules: [
      { rail: 1, offset: 0, cycleDuration: 14, warningDuration: 4, sweepDuration: 4.5 },
      { rail: 2, offset: 7, cycleDuration: 16, warningDuration: 4, sweepDuration: 4.5 }
    ],
    hazardZoneCount: 2,
    hazardBandWidth: 0.075,
    splitAt: 0.5,
    trackPositions: [0.16, 0.28, 0.4, 0.6, 0.72, 0.84],
    bobbins: [
      { rail: 1, x: 0.16, charge: 1, targetRail: 1, targetX: 0.4 },
      { rail: 1, x: 0.84, charge: -1, targetRail: 1, targetX: 0.6 },
      { rail: 2, x: 0.84, charge: 1, targetRail: 2, targetX: 0.6 },
      { rail: 2, x: 0.16, charge: -1, targetRail: 2, targetX: 0.4 }
    ]
  }
];
const BOBBIN_CHARGE_COLORS = {
  positive: ["#f3c76d", "#e7ae54", "#ffe29a"],
  negative: ["#84ccff", "#b39bff", "#78e1d4"]
};
const keysDown = new Set();
const directions = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right"
};
const heldDirections = new Set();
let gameAudioContext = null;
let masterAudioGain = null;
const audioSettings = { muted: false, volume: 0.65 };

const state = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  lastFrame: 0,
  level: 1,
  elapsed: 0,
  animationTime: 0,
  gameState: GAME_STATES.MENU,
  resumeGameState: null,
  score: 0,
  points: 0,
  seamPoints: 0,
  timeBonus: 0,
  cleanRunBonus: 0,
  invalidPenalty: 0,
  invalidMoves: 0,
  penumbraContacts: 0,
  starsEarned: 0,
  remainingTime: LEVELS[0].duration,
  spoolWarnings: new Set(),
  movesUsed: 0,
  player: { x: 0, y: 0 },
  motes: [],
  particles: [],
  stars: [],
  bobbins: [],
  nextBobbinId: 1,
  railFeedback: null,
  patternComplete: false,
  selectedBobbinId: null,
  tutorialCompletedAt: null,
  victoryElapsed: 0,
  penumbraEventKey: ""
};
let progress = createDefaultProgress();
let progressStorageWarning = "";

// Validate persisted records before using them for scores or level unlocks.
function createDefaultProgress() {
  return {
    version: 1,
    unlockedLevel: 1,
    levels: LEVELS.map(() => ({
      bestScore: 0,
      bestStars: 0,
      completed: false
    }))
  };
}

function getMaximumStudyScore(levelNumber) {
  const level = LEVELS[levelNumber - 1];
  return level.bobbins.length * SEAM_POINT_REWARD
    + Math.floor(level.duration) * TIME_POINT_REWARD
    + CLEAN_RUN_BONUS;
}

function reportSavedProgressIssue(message) {
  progressStorageWarning = message;
  console.warn(message);
  setMessage(message, "warning");
}

function sanitizeProgress(savedProgress) {
  const cleanProgress = createDefaultProgress();
  if (!savedProgress || typeof savedProgress !== "object" || savedProgress.version !== 1) {
    reportSavedProgressIssue("Saved progress was incompatible; a fresh observatory record will be used.");
    return cleanProgress;
  }
  if (!Array.isArray(savedProgress.levels)) {
    reportSavedProgressIssue("Saved progress was incomplete; a fresh observatory record will be used.");
    return cleanProgress;
  }

  let highestUnlockedLevel = 1;
  let hasInvalidRecord = savedProgress.levels.length !== LEVELS.length;
  let previousLevelCompleted = true;
  LEVELS.forEach((_, index) => {
    const savedRecord = savedProgress.levels[index];
    if (!savedRecord || typeof savedRecord !== "object") {
      hasInvalidRecord = true;
      return;
    }
    const record = cleanProgress.levels[index];
    if (Number.isFinite(savedRecord.bestScore)) {
      const maximumScore = getMaximumStudyScore(index + 1);
      if (!Number.isInteger(savedRecord.bestScore)
        || savedRecord.bestScore < 0
        || savedRecord.bestScore > maximumScore) {
        hasInvalidRecord = true;
      }
      record.bestScore = clamp(
        Math.floor(savedRecord.bestScore),
        0,
        maximumScore
      );
    } else {
      hasInvalidRecord = true;
    }
    if (Number.isInteger(savedRecord.bestStars)) {
      if (savedRecord.bestStars < 0 || savedRecord.bestStars > MAX_STARS) {
        hasInvalidRecord = true;
      }
      record.bestStars = clamp(savedRecord.bestStars, 0, MAX_STARS);
    } else {
      hasInvalidRecord = true;
    }
    if (typeof savedRecord.completed === "boolean") {
      record.completed = savedRecord.completed;
    } else {
      hasInvalidRecord = true;
    }
    if (record.completed && !previousLevelCompleted) {
      record.completed = false;
      hasInvalidRecord = true;
    }
    if (record.completed) {
      if (record.bestStars === 0) hasInvalidRecord = true;
      record.bestStars = Math.max(1, record.bestStars);
      highestUnlockedLevel = Math.max(highestUnlockedLevel, Math.min(LEVELS.length, index + 2));
    } else if (record.bestStars > 0) {
      record.bestStars = 0;
      hasInvalidRecord = true;
    }
    previousLevelCompleted = record.completed;
  });
  cleanProgress.unlockedLevel = highestUnlockedLevel;
  if (!Number.isInteger(savedProgress.unlockedLevel)
    || savedProgress.unlockedLevel !== highestUnlockedLevel) {
    hasInvalidRecord = true;
  }
  if (hasInvalidRecord) {
    reportSavedProgressIssue("Some saved progress was invalid; usable level records were kept.");
  }
  return cleanProgress;
}

function reportProgressStorageError(operation, error) {
  progressStorageWarning = "Progress storage is unavailable; scores will only be kept for this visit.";
  console.error(`Unable to ${operation} observatory progress in localStorage.`, error);
  setMessage(progressStorageWarning, "warning");
}

function loadProgress() {
  let serializedProgress;
  try {
    serializedProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
  } catch (error) {
    reportProgressStorageError("read", error);
    return createDefaultProgress();
  }
  if (serializedProgress === null) return createDefaultProgress();

  let savedProgress;
  try {
    savedProgress = JSON.parse(serializedProgress);
  } catch (error) {
    progressStorageWarning = "Saved progress was unreadable; a fresh observatory record will be used.";
    console.error("Unable to parse saved observatory progress.", error);
    setMessage(progressStorageWarning, "warning");
    return createDefaultProgress();
  }
  return sanitizeProgress(savedProgress);
}

function saveProgress() {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    progressStorageWarning = "";
    return true;
  } catch (error) {
    reportProgressStorageError("save", error);
    return false;
  }
}

// State transitions, responsive canvas sizing, particles, and synthesized audio.
function isGameplayActive() {
  return state.gameState === GAME_STATES.TUTORIAL
    || state.gameState === GAME_STATES.PLAYING;
}

function clearGameplayInput() {
  keysDown.clear();
  heldDirections.clear();
  document.querySelectorAll(".direction-button.is-pressed").forEach((button) => {
    button.classList.remove("is-pressed");
  });
}

function syncStateControls() {
  const active = isGameplayActive();
  document.querySelectorAll(".direction-button").forEach((button) => {
    button.disabled = !active;
  });
  updateSelectedBobbinHud();
}

function transitionGameState(nextState) {
  if (!Object.values(GAME_STATES).includes(nextState)) {
    throw new Error(`Unknown game state: ${nextState}`);
  }
  if (state.gameState === nextState) return;

  const allowedTransitions = GAME_STATE_TRANSITIONS[state.gameState];
  if (!allowedTransitions || !allowedTransitions.includes(nextState)) {
    throw new Error(`Invalid game state transition: ${state.gameState} -> ${nextState}`);
  }

  state.gameState = nextState;
  if (nextState !== GAME_STATES.PAUSED) state.resumeGameState = null;
  clearGameplayInput();
  syncStateControls();
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  state.width = LOGICAL_WIDTH;
  state.height = LOGICAL_HEIGHT;
  state.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(bounds.width * state.pixelRatio));
  canvas.height = Math.max(1, Math.round(bounds.height * state.pixelRatio));
  context.setTransform(
    canvas.width / state.width,
    0,
    0,
    canvas.height / state.height,
    0,
    0
  );
  if (!state.stars.length) createBackgroundStars();

  if (!state.player.x || !state.player.y) {
    state.player.x = state.width / 2;
    state.player.y = state.height / 2;
  } else {
    state.player.x = clamp(state.player.x, PLAYER_RADIUS, state.width - PLAYER_RADIUS);
    state.player.y = clamp(state.player.y, PLAYER_RADIUS, state.height - PLAYER_RADIUS);
  }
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

function spawnParticleBurst(x, y, count, colors, speed = 48) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = speed * (0.45 + Math.random() * 0.75);
    const lifetime = 0.45 + Math.random() * 0.55;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: lifetime,
      maxLife: lifetime,
      size: 1 + Math.random() * 2,
      color: colors[index % colors.length]
    });
  }
  if (state.particles.length > MAX_PARTICLES) {
    state.particles.splice(0, state.particles.length - MAX_PARTICLES);
  }
}

function updateParticles(deltaTime) {
  state.particles = state.particles.filter((particle) => {
    particle.life -= deltaTime;
    particle.x += particle.vx * deltaTime;
    particle.y += particle.vy * deltaTime;
    particle.vy += 28 * deltaTime;
    particle.vx *= Math.exp(-1.4 * deltaTime);
    return particle.life > 0;
  });
}

function syncAudioControls() {
  audioMuteButtons.forEach((button) => {
    button.textContent = audioSettings.muted ? "Sound muted" : "Sound on";
    button.setAttribute("aria-label", audioSettings.muted ? "Unmute sound effects" : "Mute sound effects");
    button.setAttribute("aria-pressed", String(audioSettings.muted));
  });
  audioVolumeSliders.forEach((slider) => {
    slider.value = String(audioSettings.volume);
  });
  const volumeLabel = `${Math.round(audioSettings.volume * 100)}%`;
  audioVolumeValues.forEach((value) => {
    value.textContent = volumeLabel;
  });
  if (masterAudioGain && gameAudioContext) {
    masterAudioGain.gain.setTargetAtTime(
      audioSettings.muted ? 0 : audioSettings.volume,
      gameAudioContext.currentTime,
      0.02
    );
  }
}

function disableAudioControls() {
  audioMuteButtons.forEach((button) => {
    button.disabled = true;
    button.textContent = "Audio unavailable";
    button.setAttribute("aria-label", "Audio unavailable");
    button.title = "This browser does not support Web Audio.";
  });
  audioVolumeSliders.forEach((slider) => {
    slider.disabled = true;
  });
}

function enableGameAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (typeof AudioContextConstructor !== "function") {
    disableAudioControls();
    return false;
  }
  if (!gameAudioContext) {
    try {
      gameAudioContext = new AudioContextConstructor();
      masterAudioGain = gameAudioContext.createGain();
      masterAudioGain.gain.value = audioSettings.muted ? 0 : audioSettings.volume;
      masterAudioGain.connect(gameAudioContext.destination);
      syncAudioControls();
    } catch (error) {
      console.error("Could not initialize observatory audio.", error);
      disableAudioControls();
      return false;
    }
  }
  if (gameAudioContext.state === "suspended") {
    gameAudioContext.resume().catch((error) => {
      console.error("Could not activate observatory audio.", error);
    });
  }
  return true;
}

function playTone(frequency, duration, options = {}) {
  if (!gameAudioContext
    || !masterAudioGain
    || gameAudioContext.state === "closed"
    || audioSettings.muted
    || audioSettings.volume === 0) return;

  const {
    waveform = "sine",
    volume = 0.12,
    delay = 0,
    endFrequency = frequency
  } = options;
  const now = gameAudioContext.currentTime + delay;
  const oscillator = gameAudioContext.createOscillator();
  const envelope = gameAudioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.25));
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(envelope);
  envelope.connect(masterAudioGain);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playBobbinMoveSound(bobbin) {
  const baseFrequency = bobbin.charge > 0 ? 390 : 330;
  playTone(baseFrequency, 0.16, {
    waveform: "triangle",
    volume: 0.12,
    endFrequency: baseFrequency * 1.28
  });
  playTone(baseFrequency * 1.65, 0.1, {
    waveform: "sine",
    volume: 0.045,
    delay: 0.035,
    endFrequency: baseFrequency * 1.45
  });
}

function playChargeFeedbackSound(charge, blocked = false) {
  if (blocked) {
    playTone(charge > 0 ? 230 : 190, 0.18, {
      waveform: "sawtooth",
      volume: 0.08,
      endFrequency: 105
    });
    playTone(charge > 0 ? 278 : 246, 0.12, {
      waveform: "square",
      volume: 0.035,
      delay: 0.035,
      endFrequency: 180
    });
    return;
  }
  const frequency = charge > 0 ? 620 : 470;
  playTone(frequency, 0.09, {
    waveform: "sine",
    volume: 0.055,
    endFrequency: frequency * 1.18
  });
}

function playStitchingSound() {
  playTone(680, 0.16, { waveform: "triangle", volume: 0.1, endFrequency: 430 });
  playTone(880, 0.22, { waveform: "sine", volume: 0.065, delay: 0.13, endFrequency: 1040 });
}

function playSeamLockSound() {
  [660, 880, 1100].forEach((frequency, index) => {
    playTone(frequency, 0.28, {
      waveform: "sine",
      volume: 0.075,
      delay: index * 0.075
    });
  });
}

function playSpoolWarning(secondsRemaining) {
  const frequency = secondsRemaining <= 5 ? 740 : secondsRemaining <= 10 ? 590 : 430;
  playTone(frequency, 0.18, { waveform: "triangle", volume: 0.095, endFrequency: frequency * 0.92 });
  playTone(frequency, 0.16, { waveform: "sine", volume: 0.06, delay: 0.23 });
}

function playPenumbraSound(kind = "impact") {
  if (kind === "warning") {
    playTone(500, 0.2, { waveform: "triangle", volume: 0.08, endFrequency: 370 });
    playTone(370, 0.22, { waveform: "sawtooth", volume: 0.045, delay: 0.17, endFrequency: 300 });
    return;
  }
  if (kind === "crossing") {
    playTone(320, 0.25, { waveform: "triangle", volume: 0.07, endFrequency: 220 });
    return;
  }
  playTone(420, 0.31, { waveform: "triangle", volume: 0.12, endFrequency: 180 });
  playTone(210, 0.18, { waveform: "sawtooth", volume: 0.045, delay: 0.05, endFrequency: 120 });
}

function playVictorySound(finalVictory) {
  const notes = finalVictory ? [523, 659, 784, 1047] : [523, 659, 784];
  notes.forEach((frequency, index) => {
    playTone(frequency, 0.42, {
      waveform: index === 0 ? "triangle" : "sine",
      volume: 0.085,
      delay: index * 0.13
    });
  });
}

function playFailureSound() {
  [330, 247, 165].forEach((frequency, index) => {
    playTone(frequency, 0.36, {
      waveform: "triangle",
      volume: 0.09,
      delay: index * 0.2,
      endFrequency: frequency * 0.88
    });
  });
}

// Level setup, hazard scheduling, and bobbin movement validation.
function getCurrentLevel() {
  return LEVELS[state.level - 1];
}

function formatLevelNumber(level) {
  return String(level).padStart(2, "0");
}

function getPenumbraHint() {
  const schedules = getCurrentLevel().hazardSchedules;
  if (!schedules) return "Watch for the solar penumbra.";
  const warningSeconds = Math.min(...schedules.map((schedule) => schedule.warningDuration));
  return `Shadows reverse across two zones per rail; staggered ${warningSeconds}-second warnings show their direction.`;
}

function updateLevelHud() {
  const level = getCurrentLevel();
  const levelNumber = formatLevelNumber(state.level);
  levelNumberElement.textContent = `Level ${levelNumber}`;
  levelNameElement.textContent = level.name;
  levelGuideElement.textContent = state.level === 1
    ? "Level 01: select a bobbin · arrow keys or direction pad to move"
    : `Level 02: four bobbins · ${level.moveLimit} moves · respect the split gaps`;
  fieldNoteNumberElement.textContent = String(state.level).padStart(3, "0");
  canvas.setAttribute(
    "aria-label",
    state.level === 1
      ? "Level 1 bobbin tutorial. Select a bobbin, move it to its glowing seam target, and press Enter to stitch."
      : `Level 2 split-lane challenge. Align and stitch four bobbins within ${level.moveLimit} moves while avoiding the penumbra.`
  );
  moveBudgetItemElement.hidden = level.moveLimit === null;
  updateMoveBudgetDisplay();
}

function updateMoveBudgetDisplay() {
  const moveLimit = getCurrentLevel().moveLimit;
  const movesRemaining = moveLimit === null ? null : Math.max(0, moveLimit - state.movesUsed);
  moveBudgetElement.textContent = movesRemaining === null ? "—" : String(movesRemaining);
  moveBudgetElement.classList.toggle("is-low", movesRemaining !== null && movesRemaining <= 3);
  moveBudgetElement.setAttribute(
    "aria-label",
    movesRemaining === null
      ? "Unlimited bobbin moves"
      : `${movesRemaining} moves remaining`
  );
}

function createBobbins() {
  return getCurrentLevel().bobbins.map((layout, index) => {
    const chargeType = layout.charge > 0 ? "positive" : "negative";
    const locked = Boolean(layout.locked);
    const bobbin = {
      id: `bobbin-${String(state.nextBobbinId).padStart(3, "0")}`,
      charge: layout.charge,
      currentPosition: { rail: layout.rail, x: layout.x },
      targetPosition: { rail: layout.rail, x: layout.x },
      assignedTarget: { rail: layout.targetRail, x: layout.targetX },
      movementState: locked ? "locked" : "idle",
      locked,
      stitched: locked
        && layout.rail === layout.targetRail
        && layout.x === layout.targetX,
      color: BOBBIN_CHARGE_COLORS[chargeType][index % 3],
      movementStartPosition: { rail: layout.rail, x: layout.x },
      movementProgress: 0,
      movementDuration: 0,
      confirmationTime: 0,
      penumbraLockTime: 0,
      lastPenumbraEventKey: "",
      stitchAnimationTime: 0,
      stitchAnimationDuration: 1.1
    };
    state.nextBobbinId += 1;
    return bobbin;
  });
}

function getRailY(rail) {
  const topRailY = state.height * 0.43;
  const bottomRailY = state.height * 0.68;
  return topRailY + (rail - BOBBIN_RAILS[0]) * (bottomRailY - topRailY);
}

function getRailX(position) {
  const left = state.width * 0.115;
  const usableWidth = state.width * 0.77;
  return left + usableWidth * position.x;
}

function createPenumbraHazard(rail, elapsed, schedule) {
  if (elapsed < schedule.offset) return null;
  const cycleElapsed = elapsed - schedule.offset;
  const cycle = Math.floor(cycleElapsed / schedule.cycleDuration);
  const cycleTime = cycleElapsed % schedule.cycleDuration;
  let phase;
  let progress = 0;
  if (cycleTime < schedule.warningDuration) {
    phase = "warning";
  } else if (cycleTime < schedule.warningDuration + schedule.sweepDuration) {
    phase = "active";
    progress = (cycleTime - schedule.warningDuration) / schedule.sweepDuration;
  } else {
    return null;
  }

  return {
    eventKey: `rail-${rail}-cycle-${cycle}`,
    cycle,
    rail,
    phase,
    progress,
    direction: schedule.alternateDirection && cycle % 2 === 1 ? -1 : 1,
    zoneCount: schedule.zoneCount || 1,
    bandWidth: schedule.bandWidth || PENUMBRA_BAND_WIDTH,
    warningDuration: schedule.warningDuration
  };
}

function getPenumbraHazards() {
  if (!isGameplayActive() && state.gameState !== GAME_STATES.PAUSED) return [];
  const level = getCurrentLevel();
  let onset = level.hazardDelay;
  if (level.hazardAfterTutorial) {
    if (state.tutorialCompletedAt === null) return [];
    onset += state.tutorialCompletedAt;
  }

  const elapsed = state.elapsed - onset;
  if (elapsed < 0) return [];
  if (level.hazardSchedules) {
    return level.hazardSchedules
      .map((schedule) => createPenumbraHazard(schedule.rail, elapsed, {
        ...schedule,
        alternateDirection: true,
        zoneCount: level.hazardZoneCount,
        bandWidth: level.hazardBandWidth
      }))
      .filter(Boolean);
  }

  const cycle = Math.floor(elapsed / PENUMBRA_CYCLE_DURATION);
  const rail = BOBBIN_RAILS[cycle % BOBBIN_RAILS.length];
  const hazard = createPenumbraHazard(rail, elapsed, {
    offset: 0,
    cycleDuration: PENUMBRA_CYCLE_DURATION,
    warningDuration: PENUMBRA_WARNING_DURATION,
    sweepDuration: PENUMBRA_SWEEP_DURATION,
    bandWidth: PENUMBRA_BAND_WIDTH
  });
  return hazard ? [hazard] : [];
}

function getPenumbraZones(hazard) {
  const level = getCurrentLevel();
  if (hazard.zoneCount > 1 && level.splitAt !== null) {
    const positions = level.trackPositions;
    const leftEnd = positions.filter((position) => position < level.splitAt).pop();
    const rightStart = positions.find((position) => position > level.splitAt);
    if (leftEnd !== undefined && rightStart !== undefined) {
      return [
        { left: getRailX({ x: positions[0] }), right: getRailX({ x: leftEnd }) },
        { left: getRailX({ x: rightStart }), right: getRailX({ x: positions[positions.length - 1] }) }
      ];
    }
  }
  return [{ left: state.width * 0.115, right: state.width * 0.885 }];
}

function getPenumbraBands(hazard) {
  const bandWidth = state.width * hazard.bandWidth;
  if (hazard.zoneCount === 1) {
    const left = -bandWidth + (state.width + bandWidth) * hazard.progress;
    return [{ left, right: left + bandWidth, direction: 1 }];
  }

  return getPenumbraZones(hazard).map((zone, index) => {
    const direction = hazard.direction * (index === 0 ? 1 : -1);
    const start = zone.left - bandWidth;
    const distance = zone.right - start;
    const left = direction > 0
      ? start + distance * hazard.progress
      : zone.right - distance * hazard.progress;
    return { left, right: left + bandWidth, direction };
  });
}

function isPenumbraPosition(position, hazards = getPenumbraHazards()) {
  if (!position) return false;
  const edgeSkew = state.height * 0.035;
  return hazards.some((hazard) => {
    if (hazard.phase !== "active" || Math.abs(position.rail - hazard.rail) > 0.16) return false;
    const x = getRailX(position);
    return getPenumbraBands(hazard).some(
      (band) => x >= band.left - edgeSkew && x <= band.right + edgeSkew
    );
  });
}

function updateHazardIndicator(hazards) {
  const railFeedback = state.railFeedback;
  if ((isGameplayActive() || state.gameState === GAME_STATES.PAUSED)
    && railFeedback
    && railFeedback.reason === "penumbra-contact") {
    hazardStatusElement.textContent = `Contact · R0${railFeedback.rail}`;
    hazardIndicatorElement.classList.remove("is-safe", "is-warning", "is-active");
    hazardIndicatorElement.classList.add("is-contact");
    return;
  }

  const activeRails = hazards
    .filter((hazard) => hazard.phase === "active")
    .map((hazard) => `R0${hazard.rail}`);
  const warningRails = hazards
    .filter((hazard) => hazard.phase === "warning")
    .map((hazard) => `R0${hazard.rail}`);
  let label = "Clear";
  let tone = "safe";
  if (activeRails.length && warningRails.length) {
    label = `${activeRails.join("+")} sweep · ${warningRails.join("+")} warning`;
    tone = "active";
  } else if (activeRails.length) {
    label = `${activeRails.join("+")} crossing`;
    tone = "active";
  } else if (warningRails.length) {
    label = `${warningRails.join("+")} warning`;
    tone = "warning";
  }

  if (hazardStatusElement.textContent !== label) hazardStatusElement.textContent = label;
  hazardIndicatorElement.classList.remove("is-contact", "is-warning", "is-active", "is-safe");
  hazardIndicatorElement.classList.add(`is-${tone}`);
}

function updatePenumbraNotice() {
  const hazards = getPenumbraHazards();
  updateHazardIndicator(hazards);
  if (hazards.length === 0) {
    if (!penumbraNoticeElement.hidden) {
      penumbraNoticeElement.hidden = true;
      penumbraNoticeElement.textContent = "";
      penumbraNoticeElement.classList.remove("is-active");
    }
    state.penumbraEventKey = "";
    return;
  }

  const eventKey = hazards.map((hazard) => `${hazard.eventKey}-${hazard.phase}`).join("|");
  if (state.penumbraEventKey !== eventKey) {
    state.penumbraEventKey = eventKey;
    if (hazards.some((hazard) => hazard.phase === "warning")) {
      playPenumbraSound("warning");
    } else if (hazards.some((hazard) => hazard.phase === "active")) {
      playPenumbraSound("crossing");
    }
    const descriptions = hazards.map((hazard) => {
      const direction = hazard.direction > 0
        ? "left-to-right / right-to-left"
        : "right-to-left / left-to-right";
      const pattern = hazard.zoneCount > 1
        ? `two opposing zones sweep ${direction}`
        : "a shadow band crosses the rail";
      return hazard.phase === "warning"
        ? `Rail 0${hazard.rail} warning: ${pattern}; sweep begins in ${hazard.warningDuration} seconds.`
        : `Rail 0${hazard.rail} crossing: ${pattern}. Avoid the moving shadow bands.`;
    });
    const notices = hazards.map((hazard) => hazard.phase === "warning"
      ? `RAIL 0${hazard.rail} · ${hazard.zoneCount > 1 ? "TWO-ZONE WARNING" : "WARNING"} · ${hazard.warningDuration}S`
      : `RAIL 0${hazard.rail} · ${hazard.zoneCount > 1 ? "DUAL SWEEP" : "CROSSING"}`);
    setMessage(descriptions.join(" "), hazards.some((hazard) => hazard.phase === "active") ? "hazard" : "warning");
    penumbraNoticeElement.textContent = notices.join("  ·  ");
    penumbraNoticeElement.classList.toggle(
      "is-active",
      hazards.some((hazard) => hazard.phase === "active")
    );
    penumbraNoticeElement.hidden = false;
  }
}

function isValidBobbinPosition(position) {
  if (!position) return false;
  const minimumX = BOBBIN_TRACK_POSITIONS[0];
  const maximumX = BOBBIN_TRACK_POSITIONS[BOBBIN_TRACK_POSITIONS.length - 1];
  return Number.isFinite(position.x)
    && Number.isFinite(position.rail)
    && position.x >= minimumX
    && position.x <= maximumX
    && position.rail >= BOBBIN_RAILS[0]
    && position.rail <= BOBBIN_RAILS[BOBBIN_RAILS.length - 1];
}

function getBobbinClaimedRails(bobbin) {
  if (bobbin.movementState === "moving") {
    return [bobbin.movementStartPosition.rail, bobbin.targetPosition.rail];
  }
  return [Math.round(bobbin.currentPosition.rail)];
}

function getBobbinClaimedPositions(bobbin) {
  if (bobbin.movementState === "moving") {
    return [bobbin.movementStartPosition, bobbin.targetPosition];
  }
  return [bobbin.currentPosition];
}

function validateBobbinTarget(bobbin, target) {
  if (!bobbin || !state.bobbins.includes(bobbin)) return "unknown-bobbin";
  if (bobbin.locked || bobbin.movementState === "locked") return "locked";
  if (bobbin.movementState === "moving") return "already-moving";
  if (bobbin.penumbraLockTime > 0) return "penumbra-lock";
  if (!target || !Number.isFinite(target.rail) || !BOBBIN_RAILS.includes(target.rail)) return "invalid-rail";
  if (!Number.isFinite(target.x) || !getCurrentLevel().trackPositions.includes(target.x)) return "invalid-position";
  if (!isValidBobbinPosition(bobbin.currentPosition)) return "invalid-current-position";
  const splitAt = getCurrentLevel().splitAt;
  if (splitAt !== null
    && ((bobbin.currentPosition.x < splitAt && target.x > splitAt)
      || (bobbin.currentPosition.x > splitAt && target.x < splitAt))) {
    return "split-gap";
  }
  if (Math.abs(target.x - bobbin.currentPosition.x) < 0.0001
    && Math.abs(target.rail - bobbin.currentPosition.rail) < 0.0001) {
    return "same-position";
  }

  const chargeConflict = state.bobbins.find((other) => other !== bobbin
    && other.charge === bobbin.charge
    && getBobbinClaimedRails(other).includes(target.rail));
  if (chargeConflict) return "charge-conflict";

  const positionConflict = state.bobbins.find((other) => other !== bobbin
    && getBobbinClaimedPositions(other).some((position) => position.rail === target.rail
      && Math.abs(position.x - target.x) < 0.0001));
  if (positionConflict) return "position-occupied";

  if (isPenumbraPosition(target)) return "solar-penumbra";

  return null;
}

function showRailFeedback(bobbin, target, reason) {
  const rail = target && BOBBIN_RAILS.includes(target.rail)
    ? target.rail
    : Math.round(bobbin.currentPosition.rail);
  const targetX = target && Number.isFinite(target.x)
    ? clamp(target.x, BOBBIN_TRACK_POSITIONS[0], BOBBIN_TRACK_POSITIONS[BOBBIN_TRACK_POSITIONS.length - 1])
    : bobbin.currentPosition.x;
  const conflictingBobbin = reason === "charge-conflict"
    ? state.bobbins.find((other) => other !== bobbin
      && other.charge === bobbin.charge
      && getBobbinClaimedRails(other).includes(rail))
    : null;
  const charge = bobbin.charge > 0 ? "+" : "−";
  let message = "Movement rejected: choose an available rail and marked position.";

  if (reason === "charge-conflict") {
    const otherCharge = conflictingBobbin && conflictingBobbin.charge > 0 ? "+" : "−";
    const occupiedBy = conflictingBobbin ? ` Bobbin ${conflictingBobbin.id.slice(-3)} (${otherCharge}) is already there.` : "";
    message = `Charge conflict: ${charge} bobbin cannot enter Rail 0${rail}.${occupiedBy}`;
  } else if (reason === "locked") {
    message = `Movement blocked: Bobbin ${bobbin.id.slice(-3)} is locked.`;
  } else if (reason === "position-occupied") {
    message = `Movement blocked: that position on Rail 0${rail} is occupied.`;
  } else if (reason === "solar-penumbra") {
    message = `Dangerous position on Rail 0${rail}: the solar penumbra is crossing. Wait or choose another slot.`;
  } else if (reason === "split-gap") {
    message = `Split-lane gap: Bobbin ${bobbin.id.slice(-3)} cannot cross the central break.`;
  } else if (reason === "penumbra-lock") {
    message = `Bobbin ${bobbin.id.slice(-3)} is still recovering from penumbra contact.`;
  } else if (reason === "already-moving") {
    message = `Movement blocked: Bobbin ${bobbin.id.slice(-3)} is already moving.`;
  }

  state.railFeedback = { rail, x: targetX, reason, timeRemaining: 3 };
  const tone = reason === "charge-conflict"
    ? "danger"
    : ["solar-penumbra", "penumbra-lock"].includes(reason)
      ? "hazard"
      : "warning";
  setMessage(message, tone);
}

function requestBobbinMove(bobbin, target) {
  if (!isGameplayActive()) {
    setMessage("Resume the active study before moving bobbins.");
    return false;
  }
  const rejection = validateBobbinTarget(bobbin, target);
  if (rejection) {
    if (bobbin && state.bobbins.includes(bobbin)) {
      if (rejection === "charge-conflict") playChargeFeedbackSound(bobbin.charge, true);
      showRailFeedback(bobbin, target, rejection);
      registerInvalidMovement();
    }
    return false;
  }

  const moveLimit = getCurrentLevel().moveLimit;
  if (moveLimit !== null && state.movesUsed >= moveLimit) {
    setMessage(`Level ${formatLevelNumber(state.level)} movement limit reached. Reset the challenge to try another route.`);
    registerInvalidMovement();
    return false;
  }

  bobbin.movementStartPosition = { ...bobbin.currentPosition };
  bobbin.targetPosition = { rail: target.rail, x: target.x };
  bobbin.movementProgress = 0;
  bobbin.movementDuration = Math.max(
    0.55,
    Math.abs(target.x - bobbin.currentPosition.x) / 0.35,
    Math.abs(target.rail - bobbin.currentPosition.rail) * 0.9
  );
  bobbin.movementState = "moving";
  playBobbinMoveSound(bobbin);
  playChargeFeedbackSound(bobbin.charge);
  state.movesUsed += 1;
  updateMoveBudgetDisplay();
  const complete = updatePatternProgress();
  if (!complete && statusElement.textContent === "Pattern complete") {
    setStatus(state.level === 1 ? "Tutorial" : "Challenge", true);
  }
  return true;
}

function registerPenumbraContact(bobbin, hazard) {
  state.penumbraContacts += 1;
  const impactPosition = { ...bobbin.currentPosition };
  spawnParticleBurst(
    getRailX(impactPosition),
    getRailY(impactPosition.rail),
    16,
    ["#ffcb78", "#c5a5ff", "#fff0c4"],
    42
  );
  const wasMoving = bobbin.movementState === "moving";
  if (wasMoving) {
    const safePosition = { ...bobbin.movementStartPosition };
    bobbin.currentPosition = safePosition;
    bobbin.targetPosition = { ...safePosition };
    bobbin.movementStartPosition = { ...safePosition };
    bobbin.movementProgress = 0;
    bobbin.movementDuration = 0;
    bobbin.movementState = "idle";
  }

  bobbin.lastPenumbraEventKey = hazard.eventKey;
  bobbin.penumbraLockTime = PENUMBRA_STUN_DURATION;
  bobbin.confirmationTime = 0;
  state.railFeedback = {
    rail: hazard.rail,
    x: impactPosition.x,
    reason: "penumbra-contact",
    timeRemaining: PENUMBRA_STUN_DURATION
  };
  const recovery = wasMoving ? " It recoiled to its last safe stop." : "";
  setMessage(
    `Penumbra contact: Bobbin ${bobbin.id.slice(-3)} hit Rail 0${hazard.rail}.${recovery} Movement locked for ${PENUMBRA_STUN_DURATION.toFixed(1)} seconds.`,
    "hazard"
  );
  playPenumbraSound("impact");
}

function updateBobbins(deltaTime) {
  if (!isGameplayActive()) return;
  const hazards = getPenumbraHazards();
  state.bobbins.forEach((bobbin) => {
    if (!isGameplayActive()) return;
    bobbin.penumbraLockTime = Math.max(0, bobbin.penumbraLockTime - deltaTime);
    const contactHazard = !bobbin.locked && hazards.find((hazard) =>
      hazard.phase === "active"
      && bobbin.lastPenumbraEventKey !== hazard.eventKey
      && isPenumbraPosition(bobbin.currentPosition, [hazard])
    );
    if (contactHazard) {
      registerPenumbraContact(bobbin, contactHazard);
      return;
    }

    bobbin.confirmationTime = Math.max(0, bobbin.confirmationTime - deltaTime);
    if (bobbin.movementState === "stitching") {
      bobbin.stitchAnimationTime = Math.max(0, bobbin.stitchAnimationTime - deltaTime);
      if (bobbin.stitchAnimationTime === 0) {
        bobbin.stitched = true;
        bobbin.movementState = "locked";
        bobbin.confirmationTime = 1.5;
        state.seamPoints += SEAM_POINT_REWARD;
        addStudyPoints(SEAM_POINT_REWARD);
        playSeamLockSound();
        spawnParticleBurst(
          getRailX(bobbin.currentPosition),
          getRailY(bobbin.currentPosition.rail),
          18,
          [bobbin.color, "#ffe39b", "#a7e7ce"],
          46
        );
        const complete = updatePatternProgress();
        const stitchedCount = state.bobbins.filter(isBobbinStitched).length;
        if (complete) {
          completeLevel();
        } else {
          setMessage(
            `Seam ${stitchedCount}/${state.bobbins.length} stitched · +${SEAM_POINT_REWARD} points. Select the next bobbin.`,
            "success"
          );
        }
      }
      return;
    }
    if (bobbin.locked || bobbin.penumbraLockTime > 0 || bobbin.movementState !== "moving") return;

    const inPenumbra = isPenumbraPosition(bobbin.currentPosition, hazards);
    const movementRate = inPenumbra ? 0.35 : 1;
    bobbin.movementProgress = Math.min(
      1,
      bobbin.movementProgress + (deltaTime * movementRate) / bobbin.movementDuration
    );
    const progress = bobbin.movementProgress;
    const easedProgress = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    const nextPosition = {
      rail: bobbin.movementStartPosition.rail
        + (bobbin.targetPosition.rail - bobbin.movementStartPosition.rail) * easedProgress,
      x: bobbin.movementStartPosition.x
        + (bobbin.targetPosition.x - bobbin.movementStartPosition.x) * easedProgress
    };

    if (!isValidBobbinPosition(nextPosition)) {
      bobbin.targetPosition = { ...bobbin.currentPosition };
      bobbin.movementStartPosition = { ...bobbin.currentPosition };
      bobbin.movementState = "idle";
      bobbin.movementProgress = 0;
      return;
    }

    bobbin.currentPosition = nextPosition;
    if (progress >= 1) {
      bobbin.currentPosition = { ...bobbin.targetPosition };
      bobbin.movementProgress = 0;
      bobbin.movementState = isBobbinStitched(bobbin) ? "locked" : "idle";
      if (isAtAssignedTarget(bobbin)) {
        bobbin.confirmationTime = 0;
        spawnParticleBurst(
          getRailX(bobbin.currentPosition),
          getRailY(bobbin.currentPosition.rail),
          8,
          [bobbin.color, "#fff0a8"],
          28
        );
        setMessage(`Bobbin ${bobbin.id.slice(-3)} reached its seam mark. Press Enter to stitch it.`);
      }
    }
  });
}

function placeMotes(motes) {
  const margin = 30;
  motes.forEach((mote) => {
    mote.x = margin + Math.random() * Math.max(1, state.width - margin * 2);
    mote.y = margin + Math.random() * Math.max(1, state.height - margin * 2);
  });
}

// Menu progression and scoring.
function updateMenuLevelSelection() {
  const level = LEVELS[state.level - 1];
  menuSelectedLevelElement.textContent = `Level ${formatLevelNumber(state.level)} · ${level.name}`;
  updateMenuProgress();
  menuPlayButton.textContent = state.gameState === GAME_STATES.PAUSED
    && isGameplayState(state.resumeGameState)
    ? "Resume study"
    : "Play";
}

function updateMenuProgress() {
  menuLevelButtons.forEach((button) => {
    const levelNumber = Number(button.dataset.menuLevel);
    const record = progress.levels[levelNumber - 1];
    const unlocked = levelNumber <= progress.unlockedLevel;
    const status = menuLevelStatusElements.find(
      (element) => Number(element.dataset.menuLevelStatus) === levelNumber
    );
    button.disabled = !unlocked;
    button.setAttribute("aria-pressed", String(levelNumber === state.level));
    if (status) {
      const stars = `${"★".repeat(record.bestStars)}${"☆".repeat(MAX_STARS - record.bestStars)}`;
      status.textContent = unlocked
        ? `${record.completed ? "Completed" : "Unlocked"} · Best ${formatPoints(record.bestScore)} · ${stars}`
        : `Locked · Complete Level ${formatLevelNumber(levelNumber - 1)} first`;
    }
  });
}

function formatPoints(points) {
  return Math.max(0, Math.floor(points)).toLocaleString("en-US");
}

function formatStarRating(stars) {
  return `${"★".repeat(stars)}${"☆".repeat(MAX_STARS - stars)}`;
}

function updateStudyPoints() {
  studyPointsElement.textContent = formatPoints(state.points);
}

function addStudyPoints(points) {
  state.points = Math.max(0, state.points + points);
  updateStudyPoints();
}

function registerInvalidMovement() {
  if (!isGameplayActive()) return;
  state.invalidMoves += 1;
  const pointsLost = Math.min(INVALID_MOVE_PENALTY, state.points);
  state.invalidPenalty += pointsLost;
  state.points -= pointsLost;
  updateStudyPoints();
  const movementMessage = messageElement.textContent;
  const penaltyMessage = pointsLost > 0
    ? `−${pointsLost} points.`
    : "Score cannot fall below zero.";
  setMessage(
    `${movementMessage} Invalid move ${state.invalidMoves}; ${penaltyMessage}`,
    messageElement.dataset.tone || "warning"
  );
}

function calculateStarRating(levelNumber, points) {
  const scoreRatio = points / getMaximumStudyScore(levelNumber);
  return Math.min(
    MAX_STARS,
    1 + STAR_THRESHOLDS.filter((threshold) => scoreRatio >= threshold).length
  );
}

function recordLevelResult(completed) {
  const record = progress.levels[state.level - 1];
  record.bestScore = Math.max(record.bestScore, state.points);
  if (completed) {
    record.completed = true;
    record.bestStars = Math.max(record.bestStars, state.starsEarned);
    progress.unlockedLevel = Math.max(
      progress.unlockedLevel,
      Math.min(LEVELS.length, state.level + 1)
    );
  }
  updateMenuProgress();
  return saveProgress();
}

function resetStudyScoring() {
  state.points = 0;
  state.seamPoints = 0;
  state.timeBonus = 0;
  state.cleanRunBonus = 0;
  state.invalidPenalty = 0;
  state.invalidMoves = 0;
  state.penumbraContacts = 0;
  state.starsEarned = 0;
  updateStudyPoints();
}

// Main-menu panels and level lifecycle.
function closeMenuPanels() {
  menuPanels.forEach((panel) => {
    panel.hidden = true;
  });
  menuPanelsElement.hidden = true;
  menuPanelButtons.forEach((button) => {
    button.setAttribute("aria-expanded", "false");
  });
}

function toggleMenuPanel(panelName) {
  const targetPanel = menuPanels.find((panel) => panel.id === `menu-panel-${panelName}`);
  const targetButton = menuPanelButtons.find((button) => button.dataset.menuPanel === panelName);
  if (!targetPanel || !targetButton) return;
  if (!targetPanel.hidden) {
    closeMenuPanels();
    menuPlayButton.focus();
    return;
  }
  closeMenuPanels();
  targetPanel.hidden = false;
  menuPanelsElement.hidden = false;
  targetButton.setAttribute("aria-expanded", "true");
  targetPanel.querySelector("h3").focus();
}

function showMainMenu() {
  mainMenuElement.hidden = false;
  gameInterfaceElement.inert = true;
  gameInterfaceElement.setAttribute("aria-hidden", "true");
  document.body.classList.add("main-menu-open");
  closeMenuPanels();
  updateMenuLevelSelection();
  menuPlayButton.focus();
}

function hideMainMenu() {
  if (!mainMenuElement.hidden) {
    mainMenuElement.hidden = true;
    gameInterfaceElement.inert = false;
    gameInterfaceElement.setAttribute("aria-hidden", "false");
    document.body.classList.remove("main-menu-open");
  }
  canvas.focus({ preventScroll: true });
}

function openMainMenu() {
  if (isGameplayActive()) {
    pauseGame();
  } else if (state.gameState !== GAME_STATES.MENU && state.gameState !== GAME_STATES.PAUSED) {
    resetGame();
  }
  showMainMenu();
}

function selectMenuLevel(levelNumber) {
  if (!Number.isInteger(levelNumber)
    || levelNumber < 1
    || levelNumber > progress.unlockedLevel) return;
  if (state.level !== levelNumber) {
    state.level = levelNumber;
    resetGame();
  }
  closeMenuPanels();
  updateMenuLevelSelection();
  menuPlayButton.focus();
}

function startGame() {
  enableGameAudio();
  if (isGameplayActive()) {
    pauseGame();
    return;
  }
  if (state.gameState === GAME_STATES.PAUSED) {
    const resumeState = state.resumeGameState;
    if (!isGameplayState(resumeState)) return;
    transitionGameState(resumeState);
    setStatus(resumeState === GAME_STATES.TUTORIAL ? "Tutorial" : "Challenge", true);
    setMessage(`Level ${formatLevelNumber(state.level)} resumed. Select or move a bobbin to continue.`);
    updatePenumbraNotice();
    startButton.innerHTML = 'Pause study <span aria-hidden="true">Ⅱ</span>';
    hideMainMenu();
    return;
  }

  const isNewStudy = state.gameState === GAME_STATES.GAME_OVER;
  if (isNewStudy) transitionGameState(GAME_STATES.MENU);
  if (state.gameState !== GAME_STATES.MENU) return;

  const activeState = state.level === 1 ? GAME_STATES.TUTORIAL : GAME_STATES.PLAYING;
  transitionGameState(activeState);
  hideResultScreen();
  startButton.disabled = false;
  state.score = 0;
  resetStudyScoring();
  state.elapsed = 0;
  state.victoryElapsed = 0;
  state.spoolWarnings = new Set();
  state.movesUsed = 0;
  state.tutorialCompletedAt = null;
  state.penumbraEventKey = "";
  state.remainingTime = getCurrentLevel().duration;
  updateTimerDisplay();
  updateLevelHud();
  updatePenumbraNotice();
  state.player.x = state.width / 2;
  state.player.y = state.height / 2;
  state.motes = createMotes(TARGET_COUNT);
  if (isNewStudy) {
    state.selectedBobbinId = null;
    state.bobbins = createBobbins();
  }
  state.railFeedback = null;
  updatePatternProgress();
  updateSelectedBobbinHud();
  placeMotes(state.motes);
  updateScore();
  setStatus(activeState === GAME_STATES.TUTORIAL ? "Tutorial" : "Challenge", true);
  const selectedBobbin = state.bobbins.find((bobbin) => bobbin.id === state.selectedBobbinId);
  setMessage(selectedBobbin
    ? `Level ${formatLevelNumber(state.level)}: move Bobbin ${selectedBobbin.id.slice(-3)} to ${formatBobbinPosition(selectedBobbin.assignedTarget)} with the arrow keys or direction pad.`
    : state.level === 1
      ? "Level 01 tutorial: select either bobbin to inspect its charge and seam target."
      : `Split-lane challenge: four bobbins, ${getCurrentLevel().moveLimit} moves. Same charges cannot share a rail. ${getPenumbraHint()}`);
  startButton.innerHTML = 'Pause study <span aria-hidden="true">Ⅱ</span>';
  draw();
  hideMainMenu();
}

function pauseGame() {
  if (!isGameplayActive()) return;
  state.resumeGameState = state.gameState;
  transitionGameState(GAME_STATES.PAUSED);
  setStatus("Paused", false);
  setMessage("Study paused. The spool and bobbins are safe.");
  startButton.innerHTML = 'Resume study <span aria-hidden="true">↗</span>';
}

function resetGame() {
  transitionGameState(GAME_STATES.MENU);
  hideResultScreen();
  startButton.disabled = false;
  state.score = 0;
  resetStudyScoring();
  state.elapsed = 0;
  state.victoryElapsed = 0;
  state.spoolWarnings = new Set();
  state.movesUsed = 0;
  state.tutorialCompletedAt = null;
  state.penumbraEventKey = "";
  state.remainingTime = getCurrentLevel().duration;
  updateTimerDisplay();
  updateLevelHud();
  updatePenumbraNotice();
  state.motes = [];
  state.particles = [];
  state.selectedBobbinId = null;
  state.bobbins = createBobbins();
  state.railFeedback = null;
  updatePatternProgress();
  updateSelectedBobbinHud();
  state.player.x = state.width / 2;
  state.player.y = state.height / 2;
  clearGameplayInput();
  updateScore();
  setStatus("Menu", false);
  setMessage(state.level === 1
    ? "Level 01 tutorial: select either bobbin to inspect its charge and seam target."
    : `Level 02 split-lane challenge: ${getCurrentLevel().moveLimit} moves to stitch four seams. Same-charge collisions still apply. ${getPenumbraHint()}`);
  startButton.innerHTML = 'Begin study <span aria-hidden="true">↗</span>';
  draw();
}

function endLevel() {
  if (!isGameplayActive()) return;
  transitionGameState(GAME_STATES.GAME_OVER);
  playFailureSound();
  state.remainingTime = 0;
  recordLevelResult(false);
  updateTimerDisplay();
  updatePenumbraNotice();
  setStatus("Spool empty", false);
  setMessage("The spool is depleted. Restart the level to try again.", "danger");
  startButton.textContent = "Spool depleted";
  startButton.disabled = true;
  updateSelectedBobbinHud();
  showResultScreen();
}

function hideResultScreen() {
  const wasVisible = !resultOverlayElement.hidden;
  resultOverlayElement.hidden = true;
  resultOverlayElement.classList.remove("is-victory", "is-failure");
  canvasWrapElement.classList.remove("is-result");
  nextLevelNoteElement.hidden = true;
  nextLevelButton.hidden = true;
  nextLevelButton.disabled = false;
  nextLevelButton.textContent = "Next Level";
  resultRestartButton.hidden = true;
  resultRestartButton.textContent = "Restart Level";
  if (wasVisible) resizeCanvas();
}

function showResultScreen() {
  const isLevelComplete = state.gameState === GAME_STATES.LEVEL_COMPLETED;
  const isFinalVictory = state.gameState === GAME_STATES.FINAL_VICTORY;
  const isVictory = isLevelComplete || isFinalVictory;
  const stitchedCount = state.bobbins.filter(isBobbinStitched).length;
  const levelLabel = `Level ${formatLevelNumber(state.level)}`;
  resultOverlayElement.classList.toggle("is-victory", isVictory);
  resultOverlayElement.classList.toggle("is-failure", !isVictory);
  resultKickerElement.textContent = isFinalVictory
    ? "Observatory record · Complete"
    : isVictory
      ? `${levelLabel} · Observatory record`
      : `${levelLabel} · Study ended`;
  resultTitleElement.textContent = isFinalVictory
    ? "Final victory"
    : isVictory
      ? `${levelLabel} complete`
      : "Spool depleted";
  resultMessageElement.textContent = isVictory
    ? isFinalVictory
      ? "Every assigned seam across the observatory was stitched."
      : "Every assigned seam was stitched before the spool ran out."
    : `The spool emptied before all ${getCurrentLevel().bobbins.length} assigned seams were stitched. Reset and try again.`;
  resultTimeElement.textContent = formatDuration(state.elapsed);
  resultSpoolElement.textContent = formatDuration(Math.ceil(state.remainingTime));
  resultSeamsElement.textContent = `${stitchedCount}/${state.bobbins.length}`;
  resultMotesElement.textContent = `${state.score}/${TARGET_COUNT}`;
  resultScoreElement.textContent = formatPoints(state.points);
  resultStarsElement.textContent = formatStarRating(state.starsEarned);
  resultBestScoreElement.textContent = formatPoints(progress.levels[state.level - 1].bestScore);
  resultInvalidMovesElement.textContent = String(state.invalidMoves);
  resultScoreBreakdownElement.textContent = [
    `Seams +${formatPoints(state.seamPoints)}`,
    `Time +${formatPoints(state.timeBonus)}`,
    `Shadow-free +${formatPoints(state.cleanRunBonus)}`,
    `Invalid −${formatPoints(state.invalidPenalty)}`
  ].join(" · ");
  nextLevelNoteElement.textContent = isLevelComplete
    ? `Level ${formatLevelNumber(state.level + 1)} unlocked. Your best score and stars are saved in this browser.`
    : "";
  nextLevelNoteElement.hidden = !isLevelComplete;
  if (progressStorageWarning) {
    resultMessageElement.textContent += ` ${progressStorageWarning}`;
  }
  nextLevelButton.hidden = !isLevelComplete;
  resultRestartButton.hidden = !isFinalVictory && isVictory;
  resultRestartButton.textContent = isFinalVictory ? "Play Again" : "Restart Level";
  canvasWrapElement.classList.add("is-result");
  resizeCanvas();
  resultOverlayElement.hidden = false;
  (isLevelComplete ? nextLevelButton : resultRestartButton).focus();
}

function completeLevel() {
  if (!isGameplayActive() || !state.patternComplete) return;
  state.timeBonus = Math.floor(state.remainingTime) * TIME_POINT_REWARD;
  state.cleanRunBonus = state.penumbraContacts === 0 ? CLEAN_RUN_BONUS : 0;
  addStudyPoints(state.timeBonus + state.cleanRunBonus);
  state.starsEarned = calculateStarRating(state.level, state.points);
  recordLevelResult(true);
  const nextState = state.level < LEVELS.length
    ? GAME_STATES.LEVEL_COMPLETED
    : GAME_STATES.FINAL_VICTORY;
  transitionGameState(nextState);
  state.victoryElapsed = 0;
  playVictorySound(nextState === GAME_STATES.FINAL_VICTORY);
  spawnParticleBurst(
    state.width / 2,
    state.height * 0.52,
    48,
    ["#ffe39b", "#d6c9ff", "#a7e7ce", "#ffffff"],
    68
  );
  state.penumbraEventKey = "";
  updatePenumbraNotice();
  setStatus(nextState === GAME_STATES.FINAL_VICTORY ? "Final victory" : "Level complete", true);
  setMessage(
    `Every seam is stitched. ${formatPoints(state.points)} points · ${formatStarRating(state.starsEarned)}.`,
    "success"
  );
  startButton.textContent = nextState === GAME_STATES.FINAL_VICTORY ? "Final victory" : "Level complete";
  startButton.disabled = true;
  showResultScreen();
}

function formatDuration(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function advanceToNextLevel() {
  if (state.gameState !== GAME_STATES.LEVEL_COMPLETED || state.level >= LEVELS.length) return;
  state.level += 1;
  resetGame();
  startGame();
}

function restartLevel() {
  if (state.gameState !== GAME_STATES.GAME_OVER) return;
  resetGame();
  startGame();
}

function handleResultRestart() {
  if (state.gameState === GAME_STATES.FINAL_VICTORY) {
    state.level = 1;
    resetGame();
    startGame();
    return;
  }
  restartLevel();
}

function isGameplayState(gameState) {
  return gameState === GAME_STATES.TUTORIAL || gameState === GAME_STATES.PLAYING;
}

// HUD updates, bobbin selection, movement, and seam validation.
function updateTimerDisplay() {
  const totalSeconds = Math.max(0, Math.ceil(state.remainingTime));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  if (levelTimerElement.textContent !== display) {
    levelTimerElement.textContent = display;
    levelTimerElement.setAttribute(
      "aria-label",
      `${minutes} minute${minutes === 1 ? "" : "s"} ${seconds} second${seconds === 1 ? "" : "s"} remaining`
    );
  }
  levelTimerElement.classList.toggle("is-low", totalSeconds <= 20 && totalSeconds > 10);
  levelTimerElement.classList.toggle("is-critical", totalSeconds <= 10);
}

function updateScore() {
  scoreElement.textContent = String(state.score);
}

function isBobbinStitched(bobbin) {
  return bobbin.stitched && isAtAssignedTarget(bobbin);
}

function isAtAssignedTarget(bobbin) {
  return Math.abs(bobbin.currentPosition.rail - bobbin.assignedTarget.rail) < 0.0001
    && Math.abs(bobbin.currentPosition.x - bobbin.assignedTarget.x) < 0.0001;
}

function updatePatternProgress() {
  const stitchedCount = state.bobbins.filter(isBobbinStitched).length;
  const totalCount = state.bobbins.length;
  const remainingCount = totalCount - stitchedCount;
  const progress = totalCount ? stitchedCount / totalCount : 0;
  patternProgressElement.textContent = `${stitchedCount}/${totalCount} stitched`;
  remainingBobbinsElement.textContent = `${remainingCount} / ${totalCount}`;
  objectiveProgressTextElement.textContent = `${Math.round(progress * 100)}%`;
  objectiveProgressFillElement.style.width = `${progress * 100}%`;
  objectiveProgressElement.setAttribute("aria-valuemax", String(totalCount));
  objectiveProgressElement.setAttribute("aria-valuenow", String(stitchedCount));
  objectiveProgressElement.setAttribute("aria-valuetext", `${stitchedCount} of ${totalCount} seams stitched`);
  state.patternComplete = state.bobbins.length > 0 && stitchedCount === state.bobbins.length;
  if (state.patternComplete && state.gameState === GAME_STATES.TUTORIAL && state.tutorialCompletedAt === null) {
    state.tutorialCompletedAt = state.elapsed;
  }
  return state.patternComplete;
}

function formatBobbinPosition(position) {
  const railLabel = String(Math.round(position.rail)).padStart(2, "0");
  const percentage = `${Math.round(position.x * 100)}%`;
  if (Math.abs(position.rail - Math.round(position.rail)) < 0.001) {
    return `R${railLabel} · ${percentage}`;
  }
  return `R01↔02 · ${percentage}`;
}

function updateSelectedBobbinHud() {
  const bobbin = state.bobbins.find((item) => item.id === state.selectedBobbinId);
  if (!bobbin) {
    state.selectedBobbinId = null;
    selectionTitleElement.textContent = "No bobbin selected";
    selectionStateElement.textContent = "Select a bobbin to see its target seam";
    selectedIdElement.textContent = "—";
    selectedChargeElement.textContent = "—";
    selectedChargeElement.classList.remove("charge-positive", "charge-negative");
    selectionStateElement.classList.remove("state-locked", "state-aligned", "state-hazard");
    selectedCurrentElement.textContent = "—";
    selectedTargetElement.textContent = "—";
    stitchButton.disabled = true;
    stitchButton.textContent = "Stitch seam";
    return;
  }

  selectionTitleElement.textContent = `Bobbin ${bobbin.id}`;
  const movementLabel = bobbin.penumbraLockTime > 0
    ? `Shadow-stunned · ${bobbin.penumbraLockTime.toFixed(1)}s`
    : bobbin.movementState === "stitching"
      ? "Stitching"
      : isBobbinStitched(bobbin)
        ? "Stitched"
        : bobbin.locked
          ? "Locked"
          : bobbin.movementState === "moving"
            ? "Moving"
            : isAtAssignedTarget(bobbin)
              ? "At seam · Enter to stitch"
              : "Waiting";
  selectionStateElement.textContent = `${movementLabel}${bobbin.locked && isBobbinStitched(bobbin) ? " · Locked" : ""}`;
  selectionStateElement.classList.toggle("state-locked", bobbin.locked);
  selectionStateElement.classList.toggle("state-aligned", isBobbinStitched(bobbin));
  selectionStateElement.classList.toggle("state-hazard", bobbin.penumbraLockTime > 0);
  selectedIdElement.textContent = bobbin.id;
  selectedChargeElement.textContent = bobbin.charge > 0 ? "+1 · Positive" : "−1 · Negative";
  selectedChargeElement.classList.toggle("charge-positive", bobbin.charge > 0);
  selectedChargeElement.classList.toggle("charge-negative", bobbin.charge < 0);
  selectedCurrentElement.textContent = formatBobbinPosition(bobbin.currentPosition);
  selectedTargetElement.textContent = formatBobbinPosition(bobbin.assignedTarget);
  stitchButton.disabled = !isGameplayActive()
    || bobbin.locked
    || bobbin.movementState === "moving"
    || bobbin.movementState === "stitching"
    || bobbin.penumbraLockTime > 0
    || isPenumbraPosition(bobbin.currentPosition)
    || !isAtAssignedTarget(bobbin);
  stitchButton.textContent = bobbin.movementState === "stitching"
    ? "Stitching…"
    : isBobbinStitched(bobbin)
      ? "Seam stitched"
      : "Stitch seam";
}

function selectBobbinAtPointer(event) {
  if (!isGameplayActive()) return;
  const bounds = canvas.getBoundingClientRect();
  const pointer = {
    x: ((event.clientX - bounds.left) / bounds.width) * state.width,
    y: ((event.clientY - bounds.top) / bounds.height) * state.height
  };
  const hitRadius = 24 * Math.max(state.width / bounds.width, state.height / bounds.height);
  const bobbin = state.bobbins
    .map((item) => ({
      item,
      distance: Math.hypot(
        getRailX(item.currentPosition) - pointer.x,
        getRailY(item.currentPosition.rail) - pointer.y
      )
    }))
    .filter((entry) => entry.distance <= hitRadius)
    .sort((a, b) => a.distance - b.distance)[0];

  state.selectedBobbinId = bobbin ? bobbin.item.id : null;
  if (!bobbin) {
    setMessage("Select a bobbin to inspect its charge and assigned seam target.");
  } else if (isBobbinStitched(bobbin.item)) {
    setMessage(`Bobbin ${bobbin.item.id.slice(-3)} is stitched and locked. Select the other bobbin to continue.`);
  } else if (bobbin.item.movementState === "stitching") {
    setMessage(`Bobbin ${bobbin.item.id.slice(-3)} is being stitched. Wait for the seam animation to finish.`);
  } else if (bobbin.item.movementState === "moving") {
    setMessage(`Bobbin ${bobbin.item.id.slice(-3)} is moving toward ${formatBobbinPosition(bobbin.item.assignedTarget)}.`);
  } else if (bobbin.item.penumbraLockTime > 0) {
    setMessage(`Bobbin ${bobbin.item.id.slice(-3)} is recovering from the shadow. Wait ${bobbin.item.penumbraLockTime.toFixed(1)} seconds before moving it.`);
  } else if (isAtAssignedTarget(bobbin.item)) {
    setMessage(`Bobbin ${bobbin.item.id.slice(-3)} is aligned. Press Enter or Stitch seam to lock it in place.`);
  } else {
    const levelType = state.level === 1 ? "Tutorial" : "Split-lane challenge";
    setMessage(`${levelType}: move Bobbin ${bobbin.item.id.slice(-3)} to ${formatBobbinPosition(bobbin.item.assignedTarget)} using the arrow keys or direction pad.`);
  }
  updateSelectedBobbinHud();
  draw();
}

function clearBobbinSelection() {
  state.selectedBobbinId = null;
  setMessage("Selection cleared. Select a bobbin to see its seam target and controls.");
  updateSelectedBobbinHud();
  draw();
}

function moveSelectedBobbin(direction) {
  if (!isGameplayActive()) {
    setMessage(state.gameState === GAME_STATES.PAUSED
      ? "Resume the study before moving bobbins."
      : "Begin or restart the study before moving bobbins.");
    return false;
  }
  const bobbin = state.bobbins.find((item) => item.id === state.selectedBobbinId);
  if (!bobbin) {
    setMessage("Select a bobbin before using the rail controls.");
    return false;
  }
  if (bobbin.penumbraLockTime > 0) {
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is recovering from the shadow for ${bobbin.penumbraLockTime.toFixed(1)} more seconds.`);
    registerInvalidMovement();
    return false;
  }
  if (bobbin.movementState === "stitching") {
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is being stitched and cannot move.`);
    registerInvalidMovement();
    return false;
  }
  if (bobbin.locked) {
    showRailFeedback(bobbin, bobbin.assignedTarget, "locked");
    registerInvalidMovement();
    return false;
  }
  if (bobbin.movementState === "moving") {
    showRailFeedback(bobbin, bobbin.targetPosition, "already-moving");
    registerInvalidMovement();
    return false;
  }
  let target;
  if (direction === "left" || direction === "right") {
    const trackPositions = getCurrentLevel().trackPositions;
    const currentIndex = trackPositions.findIndex(
      (position) => Math.abs(position - bobbin.currentPosition.x) < 0.0001
    );
    const nextIndex = currentIndex + (direction === "left" ? -1 : 1);
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= trackPositions.length) {
      setMessage(`Bobbin ${bobbin.id.slice(-3)} is at the horizontal rail boundary.`, "warning");
      registerInvalidMovement();
      return false;
    }
    target = {
      rail: Math.round(bobbin.currentPosition.rail),
      x: trackPositions[nextIndex]
    };
  } else {
    const currentIndex = BOBBIN_RAILS.indexOf(Math.round(bobbin.currentPosition.rail));
    const nextIndex = currentIndex + (direction === "up" ? -1 : 1);
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= BOBBIN_RAILS.length) {
      setMessage(`Bobbin ${bobbin.id.slice(-3)} is at the vertical rail boundary.`, "warning");
      registerInvalidMovement();
      return false;
    }
    target = {
      rail: BOBBIN_RAILS[nextIndex],
      x: bobbin.currentPosition.x
    };
  }

  if (!requestBobbinMove(bobbin, target)) return false;
  setMessage(`Moving Bobbin ${bobbin.id.slice(-3)} toward ${formatBobbinPosition(bobbin.assignedTarget)}. Use Enter or Stitch seam when aligned.`);
  updateSelectedBobbinHud();
  return true;
}

function stitchSelectedBobbin() {
  if (!isGameplayActive()) {
    setMessage(state.gameState === GAME_STATES.PAUSED
      ? "Resume the study before stitching a seam."
      : "Begin or restart the study before stitching a seam.");
    return false;
  }
  const bobbin = state.bobbins.find((item) => item.id === state.selectedBobbinId);
  if (!bobbin) {
    setMessage("Select a bobbin before stitching a seam.");
    return false;
  }
  if (bobbin.movementState === "stitching") {
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is already being stitched.`);
    return false;
  }
  if (bobbin.locked) {
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is already stitched and locked.`);
    return false;
  }
  if (bobbin.movementState === "moving") {
    setMessage(`Wait for bobbin ${bobbin.id.slice(-3)} to stop before stitching.`);
    return false;
  }
  if (bobbin.penumbraLockTime > 0) {
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is recovering from the shadow for ${bobbin.penumbraLockTime.toFixed(1)} more seconds.`);
    return false;
  }
  if (isPenumbraPosition(bobbin.currentPosition)) {
    showRailFeedback(bobbin, bobbin.currentPosition, "solar-penumbra");
    return false;
  }
  if (!isAtAssignedTarget(bobbin)) {
    state.railFeedback = {
      rail: bobbin.assignedTarget.rail,
      x: bobbin.assignedTarget.x,
      reason: "alignment-required",
      timeRemaining: 2
    };
    setMessage(`Bobbin ${bobbin.id.slice(-3)} is not at its seam target. Move to ${formatBobbinPosition(bobbin.assignedTarget)} before stitching.`);
    return false;
  }

  bobbin.locked = true;
  bobbin.stitched = false;
  bobbin.movementState = "stitching";
  bobbin.stitchAnimationTime = bobbin.stitchAnimationDuration;
  bobbin.confirmationTime = 0;
  playStitchingSound();
  setMessage(`Stitching bobbin ${bobbin.id.slice(-3)} into the seam...`);
  updateSelectedBobbinHud();
  draw();
  return true;
}

function setStatus(label, isActive) {
  statusElement.textContent = label;
  statusDot.classList.toggle("is-live", isActive);
}

function setMessage(message, tone = "neutral") {
  messageElement.textContent = message;
  messageElement.dataset.tone = tone;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Active-study simulation and bonus collection.
function movePlayer(deltaTime) {
  if (!isGameplayActive()) return;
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
  if (!isGameplayActive()) return;
  state.motes = state.motes.filter((mote) => {
    const distance = Math.hypot(state.player.x - mote.x, state.player.y - mote.y);
    if (distance > PLAYER_RADIUS + 9) return true;

    state.score += 1;
    updateScore();
    if (state.score === TARGET_COUNT) setMessage("Starlight bonus complete. Continue the seam tutorial.");
    return false;
  });
}

function update(deltaTime) {
  if (state.gameState !== GAME_STATES.PAUSED) {
    state.animationTime += deltaTime;
  }
  if (state.gameState === GAME_STATES.LEVEL_COMPLETED
    || state.gameState === GAME_STATES.FINAL_VICTORY) {
    state.victoryElapsed += deltaTime;
    updateParticles(deltaTime);
    return;
  }
  if (!isGameplayActive()) {
    if (state.gameState === GAME_STATES.MENU || state.gameState === GAME_STATES.GAME_OVER) {
      updateParticles(deltaTime);
    }
    return;
  }
  updateParticles(deltaTime);
  if (state.railFeedback) {
    state.railFeedback.timeRemaining -= deltaTime;
    if (state.railFeedback.timeRemaining <= 0) state.railFeedback = null;
  }
  state.elapsed += deltaTime;
  state.remainingTime = Math.max(0, state.remainingTime - deltaTime);
  [30, 10, 5].forEach((threshold) => {
    if (state.remainingTime > 0
      && state.remainingTime <= threshold
      && !state.spoolWarnings.has(threshold)) {
      state.spoolWarnings.add(threshold);
      playSpoolWarning(threshold);
    }
  });
  updateTimerDisplay();
  if (state.remainingTime <= 0) {
    endLevel();
    return;
  }
  updatePenumbraNotice();
  updateBobbins(deltaTime);
  if (!isGameplayActive()) return;
  movePlayer(deltaTime);
  collectMotes();
}

// Procedural observatory artwork and animation.
function drawStars() {
  state.stars.forEach((star) => {
    const shimmer = 0.32 + (Math.sin(state.animationTime * 1.2 + star.phase) + 1) * 0.18;
    context.fillStyle = `rgba(218, 218, 255, ${shimmer})`;
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  });
}

function drawDome() {
  const { width, height } = state;
  const centerX = width / 2;
  const domeBase = height * 0.66;

  context.save();
  context.beginPath();
  context.moveTo(0, domeBase);
  context.quadraticCurveTo(centerX, -height * 0.43, width, domeBase);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.clip();

  const glass = context.createLinearGradient(0, 0, 0, height);
  glass.addColorStop(0, "rgba(30, 34, 66, 0.22)");
  glass.addColorStop(0.58, "rgba(33, 29, 59, 0.08)");
  glass.addColorStop(1, "rgba(13, 19, 34, 0.62)");
  context.fillStyle = glass;
  context.fillRect(0, 0, width, height);

  const aurora = context.createRadialGradient(centerX, height * 0.16, 2, centerX, height * 0.16, width * 0.56);
  aurora.addColorStop(0, "rgba(121, 104, 183, 0.22)");
  aurora.addColorStop(0.55, "rgba(79, 74, 133, 0.08)");
  aurora.addColorStop(1, "rgba(40, 42, 78, 0)");
  context.fillStyle = aurora;
  context.fillRect(0, 0, width, height * 0.7);

  context.strokeStyle = "rgba(189, 190, 225, 0.19)";
  context.lineWidth = 1;
  for (let index = 0; index < 5; index += 1) {
    const inset = index * width * 0.075;
    context.beginPath();
    context.moveTo(inset, domeBase - index * height * 0.018);
    context.quadraticCurveTo(centerX, -height * (0.43 - index * 0.035), width - inset, domeBase - index * height * 0.018);
    context.stroke();
  }

  for (let index = -4; index <= 4; index += 1) {
    const offset = index / 4;
    context.beginPath();
    context.moveTo(centerX + offset * width * 0.12, -height * 0.04);
    context.quadraticCurveTo(centerX + offset * width * 0.41, height * 0.19, centerX + offset * width * 0.49, domeBase);
    context.strokeStyle = index === 0 ? "rgba(219, 199, 157, 0.36)" : "rgba(182, 187, 222, 0.24)";
    context.lineWidth = index === 0 ? 2 : 1;
    context.stroke();
  }

  context.strokeStyle = "rgba(205, 196, 225, 0.19)";
  context.lineWidth = 1;
  for (let index = 1; index <= 4; index += 1) {
    const y = height * (index * 0.12);
    const halfWidth = width * (0.12 + index * 0.105);
    context.beginPath();
    context.ellipse(centerX, -height * 0.06, halfWidth, height * (0.12 + index * 0.047), 0, 0.16, Math.PI - 0.16);
    context.stroke();
  }

  context.restore();

  context.beginPath();
  context.moveTo(0, domeBase);
  context.quadraticCurveTo(centerX, -height * 0.43, width, domeBase);
  context.strokeStyle = "rgba(220, 210, 235, 0.42)";
  context.lineWidth = 2;
  context.stroke();
}

function drawMetalSupports() {
  const { width, height } = state;
  const supportGradient = context.createLinearGradient(0, 0, width, 0);
  supportGradient.addColorStop(0, "#272a3b");
  supportGradient.addColorStop(0.08, "#7b7c8e");
  supportGradient.addColorStop(0.13, "#34364a");
  supportGradient.addColorStop(0.87, "#34364a");
  supportGradient.addColorStop(0.92, "#888697");
  supportGradient.addColorStop(1, "#272a3b");

  context.save();
  context.fillStyle = supportGradient;
  context.fillRect(0, 0, width * 0.035, height);
  context.fillRect(width * 0.965, 0, width * 0.035, height);
  context.fillStyle = "rgba(8, 12, 24, 0.52)";
  context.fillRect(width * 0.035, height * 0.66, width * 0.018, height * 0.34);
  context.fillRect(width * 0.947, height * 0.66, width * 0.018, height * 0.34);

  for (let index = 0; index < 5; index += 1) {
    const y = height * (0.12 + index * 0.17);
    context.fillStyle = index % 2 ? "#b69b63" : "#b7b9ca";
    context.fillRect(width * 0.012, y, width * 0.012, 3);
    context.fillRect(width * 0.976, y, width * 0.012, 3);
  }
  context.restore();
}

function drawBalconySide(x, y, direction) {
  const { width, height } = state;
  const length = width * 0.23;
  const outerX = x;
  const innerX = x + direction * length;
  const lip = height * 0.022;

  context.save();
  const deck = context.createLinearGradient(0, y - lip, 0, y + lip);
  deck.addColorStop(0, "#9593a4");
  deck.addColorStop(0.22, "#55576c");
  deck.addColorStop(1, "#252a3d");
  context.fillStyle = deck;
  context.beginPath();
  context.moveTo(outerX, y - lip * 0.4);
  context.quadraticCurveTo(outerX + direction * length * 0.45, y - lip * 0.8, innerX, y - lip * 0.25);
  context.lineTo(innerX, y + lip);
  context.quadraticCurveTo(outerX + direction * length * 0.45, y + lip * 0.48, outerX, y + lip * 0.55);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(226, 218, 232, 0.68)";
  context.lineWidth = 1.4;
  context.beginPath();
  context.moveTo(outerX, y - height * 0.065);
  context.quadraticCurveTo(outerX + direction * length * 0.46, y - height * 0.09, innerX, y - height * 0.052);
  context.stroke();

  context.strokeStyle = "rgba(163, 165, 190, 0.48)";
  context.lineWidth = 1;
  for (let index = 1; index <= 4; index += 1) {
    const postX = outerX + direction * length * (index / 5);
    const postTop = y - height * (0.066 + Math.sin((index / 5) * Math.PI) * 0.018);
    context.beginPath();
    context.moveTo(postX, postTop);
    context.lineTo(postX, y - lip * 0.1);
    context.stroke();
  }

  context.fillStyle = "#d9bc79";
  context.beginPath();
  context.arc(innerX, y - height * 0.052, 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawBalconies() {
  drawBalconySide(0, state.height * 0.34, 1);
  drawBalconySide(state.width, state.height * 0.34, -1);
  drawBalconySide(0, state.height * 0.78, 1);
  drawBalconySide(state.width, state.height * 0.78, -1);
}

function drawBobbinRail(y, index) {
  const { width, height } = state;
  const left = width * 0.115;
  const right = width * 0.885;
  const splitAt = getCurrentLevel().splitAt;
  const splitGap = splitAt === null
    ? null
    : [getRailX({ x: splitAt - 0.1 }), getRailX({ x: splitAt + 0.1 })];
  const segments = splitGap
    ? [[left, splitGap[0]], [splitGap[1], right]]
    : [[left, right]];
  const railHeight = Math.max(3, height * 0.009);
  const glow = context.createLinearGradient(left, y, right, y);
  glow.addColorStop(0, "rgba(207, 179, 118, 0.24)");
  glow.addColorStop(0.5, "rgba(232, 205, 150, 0.82)");
  glow.addColorStop(1, "rgba(207, 179, 118, 0.24)");

  context.save();
  context.shadowColor = "rgba(221, 190, 126, 0.42)";
  context.shadowBlur = 12;
  context.fillStyle = glow;
  segments.forEach(([segmentStart, segmentEnd]) => {
    context.fillRect(segmentStart, y - railHeight / 2, segmentEnd - segmentStart, railHeight);
  });
  context.shadowBlur = 0;

  const metal = context.createLinearGradient(0, y - 5, 0, y + 5);
  metal.addColorStop(0, "#ebe5d7");
  metal.addColorStop(0.35, "#777a8a");
  metal.addColorStop(0.7, "#34394e");
  metal.addColorStop(1, "#d2b778");
  context.fillStyle = metal;
  segments.forEach(([segmentStart, segmentEnd]) => {
    context.fillRect(segmentStart, y - 2, segmentEnd - segmentStart, 4);
  });

  for (let indexPost = 0; indexPost < 5; indexPost += 1) {
    if (splitGap && indexPost === 2) continue;
    const postX = left + ((right - left) * indexPost) / 4;
    const lightPulse = 0.55 + (Math.sin(state.animationTime * 2.4 + index * 1.7 + indexPost) + 1) * 0.2;
    context.fillStyle = "#6d7182";
    context.fillRect(postX - 2, y - height * 0.035, 4, height * 0.07);
    context.globalAlpha = lightPulse;
    context.shadowColor = "#ffe39b";
    context.shadowBlur = 5 + lightPulse * 7;
    context.fillStyle = "#dfc585";
    context.beginPath();
    context.arc(postX, y, 3, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  if (splitGap) {
    splitGap.forEach((postX, lightIndex) => {
      context.fillStyle = "#b69b63";
      context.fillRect(postX - 2, y - height * 0.026, 4, height * 0.052);
      const lightPulse = 0.65 + (Math.sin(state.animationTime * 3 + lightIndex * Math.PI) + 1) * 0.17;
      context.globalAlpha = lightPulse;
      context.shadowColor = "#ffe39b";
      context.shadowBlur = 8 + lightPulse * 8;
      context.fillStyle = "#ffe39b";
      context.beginPath();
      context.arc(postX, y, 3.5, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
      context.shadowBlur = 0;
    });
  }

  context.fillStyle = "#c8a75e";
  context.font = "9px Consolas, monospace";
  context.textAlign = "left";
  const railLabel = state.level === 1 ? "BOBBIN RAIL" : "SPLIT LANE";
  context.fillText(`${railLabel} 0${index}`, left + 6, y - 8);
  context.restore();
}

function drawBobbin(bobbin) {
  const x = getRailX(bobbin.currentPosition);
  const railY = getRailY(bobbin.currentPosition.rail);
  const bob = bobbin.movementState === "moving"
    ? Math.sin(state.animationTime * 10 + bobbin.id.length) * 1.4
    : 0;
  const y = railY + bob;
  const isLocked = bobbin.locked;
  const isStitched = isBobbinStitched(bobbin);
  const isSelected = state.selectedBobbinId === bobbin.id;

  context.save();
  context.translate(x, y);
  if (isSelected) {
    const pulse = 1 + Math.sin(state.animationTime * 5) * 0.08;
    context.strokeStyle = "#fff0a8";
    context.shadowColor = "#ffe68a";
    context.shadowBlur = 16;
    context.lineWidth = 2;
    context.setLineDash([4, 3]);
    context.lineDashOffset = -state.animationTime * 12;
    context.beginPath();
    context.arc(0, 0, 19 * pulse, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.shadowBlur = 0;
  }
  if (bobbin.confirmationTime > 0) {
    const progress = 1 - bobbin.confirmationTime / 1.5;
    context.globalAlpha = bobbin.confirmationTime / 1.5;
    context.strokeStyle = "#a7e7ce";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, 15 + progress * 10, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
  }
  if (bobbin.stitchAnimationTime > 0) drawStitchingEffect(bobbin);
  context.shadowColor = bobbin.color;
  context.shadowBlur = isStitched ? 10 : 14;
  context.fillStyle = bobbin.color;
  context.beginPath();
  context.ellipse(0, -9, 9, 4, 0, 0, Math.PI * 2);
  context.fill();
  context.fillRect(-7, -9, 14, 18);
  context.beginPath();
  context.ellipse(0, 9, 9, 4, 0, 0, Math.PI * 2);
  context.fill();

  context.shadowBlur = 0;
  context.strokeStyle = isLocked ? "rgba(244, 238, 220, 0.8)" : "rgba(255, 255, 255, 0.72)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-5, -6);
  context.lineTo(5, -6);
  context.moveTo(-5, 6);
  context.lineTo(5, 6);
  context.stroke();

  context.save();
  const windingDirection = bobbin.charge > 0 ? 1 : -1;
  context.rotate(state.animationTime * windingDirection * (isLocked ? 0.35 : 0.85));
  context.strokeStyle = "rgba(255, 255, 255, 0.48)";
  context.lineWidth = 0.8;
  context.beginPath();
  context.ellipse(0, 0, 5.4, 7.2, 0, 0, Math.PI * 2);
  context.moveTo(-3.5, -3);
  context.lineTo(3.5, -3);
  context.moveTo(-3.5, 3);
  context.lineTo(3.5, 3);
  context.stroke();
  context.restore();

  context.fillStyle = "#182033";
  context.font = "bold 12px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(bobbin.charge > 0 ? "+" : "−", 0, 0);

  if (isLocked) {
    context.strokeStyle = "#f4e4b7";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(0, -15, 3, Math.PI, 0);
    context.stroke();
    context.fillStyle = "#f4e4b7";
    context.fillRect(-3, -15, 6, 5);
  }

  context.fillStyle = "rgba(235, 231, 245, 0.72)";
  context.font = "7px Consolas, monospace";
  context.textBaseline = "top";
  context.fillText(bobbin.id.slice(-3), 0, 15);
  if (isStitched) {
    context.fillStyle = "#a7e7ce";
    context.font = "bold 11px system-ui, sans-serif";
    context.textBaseline = "middle";
    context.fillText("✓", 12, -13);
  }
  if (bobbin.penumbraLockTime > 0) {
    const pulse = 1 + Math.sin(state.animationTime * 16) * 0.1;
    context.strokeStyle = "#ffca7b";
    context.shadowColor = "#ff9f4d";
    context.shadowBlur = 12;
    context.lineWidth = 2;
    context.setLineDash([2, 4]);
    context.lineDashOffset = state.animationTime * 10;
    context.beginPath();
    context.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.shadowBlur = 0;
    context.fillStyle = "#ffe0a6";
    context.font = "bold 7px Consolas, monospace";
    context.textBaseline = "bottom";
    context.fillText("SHADE HIT", 0, -23);
  }
  context.restore();
}

function drawStitchingEffect(bobbin) {
  const progress = 1 - bobbin.stitchAnimationTime / bobbin.stitchAnimationDuration;
  context.save();
  context.strokeStyle = "#fff0a8";
  context.fillStyle = "#fff0a8";
  context.shadowColor = "#ffe17d";
  context.shadowBlur = 9;
  context.lineWidth = 1.5;

  const stitchesToDraw = Math.ceil(progress * 8);
  for (let index = 0; index < stitchesToDraw; index += 1) {
    const angle = -Math.PI / 2 + (index / 8) * Math.PI * 2;
    const x = Math.cos(angle) * 17;
    const y = Math.sin(angle) * 17;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.beginPath();
    context.moveTo(-2, -2);
    context.lineTo(2, 2);
    context.moveTo(-2, 2);
    context.lineTo(2, -2);
    context.stroke();
    context.restore();
  }

  const needleAngle = -Math.PI / 2 + progress * Math.PI * 2;
  const needleX = Math.cos(needleAngle) * 17;
  const needleY = Math.sin(needleAngle) * 17;
  context.strokeStyle = "rgba(255, 242, 190, 0.9)";
  context.lineWidth = 1;
  context.setLineDash([2, 3]);
  context.lineDashOffset = -state.animationTime * 14;
  context.beginPath();
  context.moveTo(-8, 2);
  context.quadraticCurveTo(needleX * 0.55, needleY - 5, needleX, needleY);
  context.stroke();
  context.setLineDash([]);

  context.save();
  context.translate(needleX, needleY);
  context.rotate(needleAngle);
  context.beginPath();
  context.moveTo(0, -4);
  context.lineTo(3, 0);
  context.lineTo(0, 4);
  context.lineTo(-3, 0);
  context.closePath();
  context.fill();
  context.restore();
  context.restore();
}

function drawBobbinTargets() {
  state.bobbins.forEach((bobbin) => {
    const x = getRailX(bobbin.assignedTarget);
    const y = getRailY(bobbin.assignedTarget.rail);
    const stitched = isBobbinStitched(bobbin);
    const atTarget = isAtAssignedTarget(bobbin);
    const isStitching = bobbin.movementState === "stitching";
    const color = stitched ? "#a7e7ce" : atTarget || isStitching ? "#ffe39b" : bobbin.color;
    const pulse = stitched
      ? 0.94 + Math.sin(state.animationTime * 2 + bobbin.id.length) * 0.035
      : 1 + Math.sin(state.animationTime * 3 + bobbin.id.length) * 0.08;

    context.save();
    context.globalAlpha = stitched ? 0.78 : 0.58;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;
    context.shadowColor = color;
    context.shadowBlur = stitched ? 12 : 8;
    context.beginPath();
    context.arc(x, y, 13 * pulse, 0, Math.PI * 2);
    context.stroke();
    const orbitAngle = state.animationTime * (stitched ? 0.55 : 1.3) + bobbin.id.length;
    const orbitX = x + Math.cos(orbitAngle) * 17;
    const orbitY = y + Math.sin(orbitAngle) * 9;
    context.globalAlpha = stitched ? 0.72 : 0.9;
    context.shadowBlur = 8;
    context.beginPath();
    context.arc(orbitX, orbitY, 1.7, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.globalAlpha = stitched ? 0.78 : 0.58;
    context.beginPath();
    context.moveTo(x, y - 5);
    context.lineTo(x + 5, y);
    context.lineTo(x, y + 5);
    context.lineTo(x - 5, y);
    context.closePath();
    context.stroke();
    context.font = "7px Consolas, monospace";
    context.textAlign = "center";
    const markerLabel = stitched ? "STITCHED" : isStitching ? "STITCHING" : atTarget ? "PRESS ENTER" : `SEAM ${bobbin.id.slice(-3)}`;
    context.fillText(markerLabel, x, y - 19);
    context.restore();
  });
}

function drawBobbinAlignmentLines() {
  state.bobbins.forEach((bobbin) => {
    if (isAtAssignedTarget(bobbin)) return;
    context.save();
    context.globalAlpha = 0.22;
    context.strokeStyle = bobbin.color;
    context.lineWidth = 1;
    context.setLineDash([2, 5]);
    context.beginPath();
    context.moveTo(getRailX(bobbin.currentPosition), getRailY(bobbin.currentPosition.rail));
    context.lineTo(getRailX(bobbin.assignedTarget), getRailY(bobbin.assignedTarget.rail));
    context.stroke();
    context.restore();
  });
}

function drawBobbins() {
  state.bobbins.forEach(drawBobbin);
}

function drawRailFeedback() {
  const feedback = state.railFeedback;
  if (!feedback) return;

  const x = getRailX({ rail: feedback.rail, x: feedback.x });
  const y = getRailY(feedback.rail);
  const pulse = 1 + Math.sin(state.animationTime * 9) * 0.12;
  const isPenumbra = ["solar-penumbra", "penumbra-contact", "penumbra-lock"].includes(feedback.reason);
  context.save();
  context.globalAlpha = Math.min(1, feedback.timeRemaining / 0.35);
  context.strokeStyle = isPenumbra ? "#ffcf84" : "#ff7583";
  context.fillStyle = isPenumbra ? "#ffe0a6" : "#ff9aa1";
  context.lineWidth = 2;
  context.shadowColor = isPenumbra ? "#ffb84d" : "#ff5268";
  context.shadowBlur = 13;
  context.beginPath();
  context.arc(x, y, 15 * pulse, 0, Math.PI * 2);
  context.stroke();
  context.shadowBlur = 0;
  context.font = "bold 8px Consolas, monospace";
  context.textAlign = "center";
  const label = feedback.reason === "penumbra-contact"
    ? "PENUMBRA HIT"
    : isPenumbra
      ? "PENUMBRA HAZARD"
    : feedback.reason === "charge-conflict"
      ? "CHARGE CONFLICT"
      : feedback.reason === "alignment-required"
        ? "REACH SEAM TARGET"
        : "MOVE REJECTED";
  context.fillText(label, x, y - 22);
  context.restore();
}

function drawPenumbraHazard() {
  const hazards = getPenumbraHazards();
  const { width, height } = state;
  hazards.forEach((hazard) => {
    const railY = getRailY(hazard.rail);
    const balconyY = hazard.rail === 1 ? height * 0.34 : height * 0.78;
    context.save();

    if (hazard.phase === "warning") {
      const pulse = 0.5 + (Math.sin(state.animationTime * 7) + 1) * 0.18;
      const warningTop = Math.min(railY, balconyY) - height * 0.014;
      const warningHeight = Math.abs(railY - balconyY) + height * 0.028;
      context.globalAlpha = pulse;
      context.fillStyle = "rgba(255, 190, 101, 0.13)";

      if (hazard.zoneCount === 1) {
        context.fillRect(0, warningTop, width, warningHeight);
        context.strokeStyle = "rgba(255, 207, 132, 0.9)";
        context.shadowColor = "#ffb84d";
        context.shadowBlur = 10;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(width * 0.115, railY);
        context.lineTo(width * 0.885, railY);
        context.stroke();
        context.shadowBlur = 0;
        context.setLineDash([5, 6]);
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(0, balconyY);
        context.lineTo(width, balconyY);
        context.stroke();
      } else {
        const zones = getPenumbraZones(hazard);
        const bands = getPenumbraBands(hazard);
        zones.forEach((zone, index) => {
          const direction = hazard.direction * (index === 0 ? 1 : -1);
          const arrowX = direction > 0
            ? zone.right - width * 0.018
            : zone.left + width * 0.018;
          const arrowSize = Math.max(3, width * 0.008);
          context.fillStyle = "rgba(255, 190, 101, 0.13)";
          context.fillRect(zone.left, warningTop, zone.right - zone.left, warningHeight);
          context.strokeStyle = "rgba(255, 207, 132, 0.9)";
          context.shadowColor = "#ffb84d";
          context.shadowBlur = 10;
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(zone.left, railY);
          context.lineTo(zone.right, railY);
          context.stroke();
          context.shadowBlur = 0;
          context.setLineDash([5, 6]);
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(zone.left, balconyY);
          context.lineTo(zone.right, balconyY);
          context.stroke();
          context.setLineDash([]);
          context.beginPath();
          context.moveTo(arrowX - direction * arrowSize, balconyY - arrowSize);
          context.lineTo(arrowX, balconyY);
          context.lineTo(arrowX - direction * arrowSize, balconyY + arrowSize);
          context.stroke();
          context.fillStyle = "rgba(255, 222, 164, 0.55)";
          context.fillRect(bands[index].left, railY - 5, bands[index].right - bands[index].left, 10);
        });
      }
    } else {
      const bands = getPenumbraBands(hazard);
      const top = hazard.rail === 1 ? height * 0.27 : height * 0.61;
      const bottom = hazard.rail === 1 ? height * 0.47 : height * 0.84;
      const skew = height * 0.035;
      bands.forEach((band) => {
        const shade = context.createLinearGradient(band.left, 0, band.right, 0);
        shade.addColorStop(0, "rgba(23, 19, 51, 0.12)");
        shade.addColorStop(0.28, "rgba(15, 17, 40, 0.67)");
        shade.addColorStop(0.72, "rgba(19, 17, 43, 0.74)");
        shade.addColorStop(1, "rgba(39, 31, 68, 0.1)");
        context.fillStyle = shade;
        context.beginPath();
        context.moveTo(band.left + skew, top);
        context.lineTo(band.right + skew, top);
        context.lineTo(band.right - skew, bottom);
        context.lineTo(band.left - skew, bottom);
        context.closePath();
        context.fill();

        context.globalAlpha = 0.34;
        context.strokeStyle = "rgba(201, 188, 238, 0.88)";
        context.lineWidth = 1;
        context.setLineDash([6, 12]);
        context.lineDashOffset = -state.animationTime * 24 * hazard.direction;
        [0.35, 0.68].forEach((ratio) => {
          const streakX = band.left + (band.right - band.left) * ratio;
          const skewOffset = skew * (1 - 2 * ratio);
          context.beginPath();
          context.moveTo(streakX + skewOffset, top);
          context.lineTo(streakX - skewOffset, bottom);
          context.stroke();
        });
        context.setLineDash([]);
        context.globalAlpha = 1;

        context.strokeStyle = "rgba(227, 197, 141, 0.55)";
        context.shadowColor = "rgba(167, 146, 207, 0.85)";
        context.shadowBlur = 12;
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(band.left + skew, top);
        context.lineTo(band.left - skew, bottom);
        context.moveTo(band.right + skew, top);
        context.lineTo(band.right - skew, bottom);
        context.stroke();
      });
    }

    context.restore();
  });
}

function drawEnvironment() {
  const { width, height } = state;
  const night = context.createLinearGradient(0, 0, 0, height);
  night.addColorStop(0, "#11192d");
  night.addColorStop(0.5, "#1c2039");
  night.addColorStop(1, "#101727");
  context.fillStyle = night;
  context.fillRect(0, 0, width, height);

  const ambient = context.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.42, width * 0.62);
  ambient.addColorStop(0, "rgba(99, 82, 153, 0.19)");
  ambient.addColorStop(1, "rgba(23, 28, 48, 0)");
  context.fillStyle = ambient;
  context.fillRect(0, 0, width, height);

  drawStars();
  drawDome();
  drawMetalSupports();
  drawBalconies();
  drawBobbinRail(height * 0.43, 1);
  drawBobbinRail(height * 0.68, 2);
  drawBobbinAlignmentLines();
  drawBobbinTargets();
  drawBobbins();
  drawPenumbraHazard();

  const floor = context.createLinearGradient(0, height * 0.82, 0, height);
  floor.addColorStop(0, "rgba(26, 31, 48, 0)");
  floor.addColorStop(1, "rgba(8, 13, 24, 0.78)");
  context.fillStyle = floor;
  context.fillRect(0, height * 0.8, width, height * 0.2);
}

function drawOrbit() {
  context.save();
  context.strokeStyle = "rgba(193, 168, 255, 0.17)";
  context.lineWidth = 1;
  context.setLineDash([3, 8]);
  context.beginPath();
  context.ellipse(state.width / 2, state.height * 0.52, state.width * 0.29, state.height * 0.28, -0.22, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawMote(mote) {
  const pulse = 1 + Math.sin(state.animationTime * 3 + mote.phase) * 0.14;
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
  const orbitAngle = state.animationTime * 1.4 + mote.phase;
  context.fillStyle = "rgba(225, 255, 242, 0.9)";
  context.beginPath();
  context.arc(
    mote.x + Math.cos(orbitAngle) * (radius + 7),
    mote.y + Math.sin(orbitAngle) * (radius + 7),
    1.2,
    0,
    Math.PI * 2
  );
  context.fill();
  context.restore();
}

function drawPlayer() {
  const { x, y } = state.player;
  const bob = Math.sin(state.animationTime * 5) * 1.5;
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

function drawParticles() {
  state.particles.forEach((particle) => {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 7;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size * (0.55 + alpha * 0.45), 0, Math.PI * 2);
    context.fill();
    context.restore();
  });
}

function drawVictoryAnimation() {
  if (state.gameState !== GAME_STATES.LEVEL_COMPLETED
    && state.gameState !== GAME_STATES.FINAL_VICTORY) return;
  const centerX = state.width / 2;
  const centerY = state.height * 0.52;
  const maxRadius = Math.min(state.width, state.height) * 0.56;

  context.save();
  context.setLineDash([4, 7]);
  for (let ring = 0; ring < 3; ring += 1) {
    const progress = (state.victoryElapsed * 0.42 + ring / 3) % 1;
    context.globalAlpha = (1 - progress) * 0.42;
    context.strokeStyle = ring % 2 === 0 ? "#ffe39b" : "#c1a8ff";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centerX, centerY, 18 + progress * maxRadius, 0, Math.PI * 2);
    context.stroke();
  }
  context.setLineDash([]);

  for (let sparkle = 0; sparkle < 24; sparkle += 1) {
    const angle = (sparkle / 24) * Math.PI * 2 + state.victoryElapsed * 0.32;
    const pulse = 0.5 + Math.sin(state.victoryElapsed * 3 + sparkle) * 0.5;
    const x = centerX + Math.cos(angle) * state.width * 0.34;
    const y = centerY + Math.sin(angle) * state.height * 0.27;
    context.globalAlpha = 0.3 + pulse * 0.65;
    context.fillStyle = sparkle % 3 === 0 ? "#ffe39b" : "#d6c9ff";
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 10;
    context.beginPath();
    context.arc(x, y, 1.2 + pulse * 1.8, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawOverlay() {
  if (isGameplayActive()
    || state.gameState === GAME_STATES.LEVEL_COMPLETED
    || state.gameState === GAME_STATES.GAME_OVER
    || state.gameState === GAME_STATES.FINAL_VICTORY) return;
  context.save();
  context.textAlign = "center";
  if (state.gameState === GAME_STATES.MENU) {
    context.fillStyle = "rgba(16, 18, 31, 0.18)";
    context.fillRect(0, 0, state.width, state.height);
    context.fillStyle = "#e9e3ff";
    context.font = "600 14px system-ui, sans-serif";
    const heading = `LEVEL ${formatLevelNumber(state.level)} · ${state.level === 1 ? "TUTORIAL" : "SPLIT-LANE CHALLENGE"}`;
    context.fillText(heading, state.width / 2, state.height * 0.2);
    context.fillStyle = "rgba(219, 216, 236, 0.65)";
    context.font = "11px system-ui, sans-serif";
    const instruction = state.level === 1
      ? "Select a bobbin, follow its target, then stitch the seam"
      : `Four bobbins · split lanes · ${getCurrentLevel().moveLimit} moves`;
    context.fillText(instruction, state.width / 2, state.height * 0.2 + 19);
  } else if (state.gameState === GAME_STATES.PAUSED) {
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
  drawEnvironment();
  drawParticles();
  drawVictoryAnimation();
  drawRailFeedback();
  drawOrbit();
  state.motes.forEach(drawMote);
  drawPlayer();
  drawOverlay();
  updateSelectedBobbinHud();
}

// Delta-time animation loop and accessible input wiring.
function frame(timestamp) {
  let remainingTime = state.lastFrame
    ? Math.max(0, Math.min((timestamp - state.lastFrame) / 1000, MAX_FRAME_DELTA))
    : 0;
  state.lastFrame = timestamp;
  while (remainingTime > 0) {
    const deltaTime = Math.min(remainingTime, MAX_SIMULATION_STEP);
    update(deltaTime);
    remainingTime -= deltaTime;
  }
  draw();
  requestAnimationFrame(frame);
}

function handleKeyDown(event) {
  if (!mainMenuElement.hidden
    || audioVolumeSliders.includes(event.target)
    || (event.target instanceof HTMLButtonElement
      && (event.code === "Enter" || event.code === "Space"))) return;
  if (directions[event.code]) {
    event.preventDefault();
    if (!isGameplayActive()) return;
    if (state.selectedBobbinId && event.code.startsWith("Arrow")) {
      if (!event.repeat) moveSelectedBobbin(directions[event.code]);
      return;
    }
    keysDown.add(event.code);
  }
  if (event.code === "Space" && !event.repeat) {
    event.preventDefault();
    startGame();
  }
  if (event.code === "Enter" && !event.repeat) {
    event.preventDefault();
    if (isGameplayActive()) stitchSelectedBobbin();
  }
  if (event.code === "Escape" && !event.repeat) {
    event.preventDefault();
    if (isGameplayActive()) {
      if (state.selectedBobbinId) clearBobbinSelection();
      else pauseGame();
    } else if (state.gameState === GAME_STATES.PAUSED) {
      startGame();
    }
  }
}

function handleKeyUp(event) {
  keysDown.delete(event.code);
}

function handleMainMenuKeyDown(event) {
  if (mainMenuElement.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (!menuPanelsElement.hidden) {
      closeMenuPanels();
      menuPlayButton.focus();
    } else if (state.gameState === GAME_STATES.PAUSED) {
      startGame();
    }
    return;
  }
  if (event.key !== "Tab") return;
  const focusableItems = [...mainMenuElement.querySelectorAll("button:not(:disabled), input:not(:disabled)")]
    .filter((element) => !element.closest("[hidden]"));
  if (focusableItems.length === 0) return;
  const firstItem = focusableItems[0];
  const lastItem = focusableItems[focusableItems.length - 1];
  if (event.shiftKey && (document.activeElement === firstItem || !mainMenuElement.contains(document.activeElement))) {
    event.preventDefault();
    lastItem.focus();
  } else if (!event.shiftKey && (document.activeElement === lastItem || !mainMenuElement.contains(document.activeElement))) {
    event.preventDefault();
    firstItem.focus();
  }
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
      button.classList.add("is-pressed");
      button.setPointerCapture(event.pointerId);
      if (state.gameState === GAME_STATES.MENU) startGame();
      if (!isGameplayActive()) return;
      if (state.selectedBobbinId) {
        moveSelectedBobbin(direction);
        return;
      }
      heldDirections.add(direction);
    });
    button.addEventListener("click", (event) => {
      if (event.detail !== 0) return;
      if (state.gameState === GAME_STATES.MENU) startGame();
      if (isGameplayActive() && state.selectedBobbinId) moveSelectedBobbin(direction);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });
}

function bindAudioControls() {
  audioMuteButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!enableGameAudio()) return;
      audioSettings.muted = !audioSettings.muted;
      syncAudioControls();
    });
  });
  audioVolumeSliders.forEach((slider) => {
    slider.addEventListener("input", () => {
      audioSettings.volume = clamp(Number(slider.value), 0, 1);
      syncAudioControls();
    });
  });
  if (typeof (window.AudioContext || window.webkitAudioContext) !== "function") {
    disableAudioControls();
  } else {
    syncAudioControls();
  }
}

openMainMenuButton.addEventListener("click", openMainMenu);
menuPlayButton.addEventListener("click", startGame);
menuPanelButtons.forEach((button) => {
  button.addEventListener("click", () => toggleMenuPanel(button.dataset.menuPanel));
});
menuLevelButtons.forEach((button) => {
  button.addEventListener("click", () => selectMenuLevel(Number(button.dataset.menuLevel)));
});
menuBackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const panel = button.closest(".menu-panel");
    const panelName = panel.id.replace("menu-panel-", "");
    closeMenuPanels();
    const navButton = menuPanelButtons.find((item) => item.dataset.menuPanel === panelName);
    if (navButton) navButton.focus();
  });
});
startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
stitchButton.addEventListener("click", stitchSelectedBobbin);
nextLevelButton.addEventListener("click", advanceToNextLevel);
resultRestartButton.addEventListener("click", handleResultRestart);
canvas.addEventListener("pointerdown", (event) => {
  if (!isGameplayActive()
    || event.isPrimary === false
    || (event.pointerType === "mouse" && event.button !== 0)) return;
  event.preventDefault();
  canvas.focus({ preventScroll: true });
  selectBobbinAtPointer(event);
});
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keydown", handleMainMenuKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  clearGameplayInput();
  if (isGameplayActive()) pauseGame();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && isGameplayActive()) pauseGame();
});
window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", resizeCanvas);
if (typeof ResizeObserver === "function") {
  const canvasResizeObserver = new ResizeObserver(resizeCanvas);
  canvasResizeObserver.observe(canvas);
}
bindDirectionButtons();
bindAudioControls();
progress = loadProgress();
updateMenuProgress();
updateStudyPoints();
state.bobbins = createBobbins();
updateLevelHud();
updatePatternProgress();
updateSelectedBobbinHud();
syncStateControls();
updateTimerDisplay();
resizeCanvas();
showMainMenu();
requestAnimationFrame(frame);
