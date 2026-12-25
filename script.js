// ============================================
// KINETIC PANTOGRAPH - Phase 26: Performance & Stability
// Animated Background, Start Screen, Main
// Character, Pantograph Kinematics, Controls,
// Mechanical Gears, Rotating Objects & Puzzles
// ============================================

const TOTAL_LEVELS = 3;

const LEVELS = [
  {
    id: 1,
    name: "Calibration",
    ratio: 1.5,
    timeLimit: 60,
    nodes: [
      { rx: 0.52, ry: 0.34, r: 22 },
      { rx: 0.72, ry: 0.52, r: 22 },
      { rx: 0.58, ry: 0.74, r: 22 },
    ],
    gears: [
      { rx: 0.78, ry: 0.24, r: 44, teeth: 14, speed: 0.55, color: "rgba(245, 185, 66, 0.42)" },
      { rx: 0.87, ry: 0.35, r: 30, teeth: 10, speed: -0.82, color: "rgba(56, 232, 255, 0.36)" },
    ],
    rotors: [
      { rx: 0.62, ry: 0.52, r: 78, speed: 0.45, color: "rgba(56, 232, 255, 0.35)" },
    ],
    hazards: [
      { type: "orbit", rx: 0.62, ry: 0.52, orbitR: 118, r: 14, speed: 0.9, phase: 0 },
    ],
  },
  {
    id: 2,
    name: "Harmonic Ratio",
    ratio: 1.8,
    timeLimit: 75,
    nodes: [
      { rx: 0.44, ry: 0.24, r: 20 },
      { rx: 0.72, ry: 0.28, r: 20 },
      { rx: 0.82, ry: 0.64, r: 20 },
      { rx: 0.54, ry: 0.72, r: 20 },
    ],
    gears: [
      { rx: 0.28, ry: 0.22, r: 42, teeth: 14, speed: 0.65, color: "rgba(245, 185, 66, 0.42)" },
      { rx: 0.36, ry: 0.32, r: 28, teeth: 10, speed: -0.98, color: "rgba(56, 232, 255, 0.38)" },
      { rx: 0.84, ry: 0.28, r: 38, teeth: 12, speed: 0.75, color: "rgba(245, 185, 66, 0.36)" },
      { rx: 0.78, ry: 0.74, r: 36, teeth: 12, speed: -0.88, color: "rgba(56, 232, 255, 0.4)" },
      { rx: 0.86, ry: 0.66, r: 22, teeth: 8, speed: 1.4, color: "rgba(245, 185, 66, 0.44)" },
    ],
    platforms: [
      { rx: 0.56, ry: 0.32, w: 96, h: 18, rangeX: 90, rangeY: 0, speed: 0.85, phase: 0 },
      { rx: 0.42, ry: 0.68, w: 96, h: 18, rangeX: 0, rangeY: 64, speed: 0.95, phase: 1.5 },
    ],
    rotors: [
      { rx: 0.62, ry: 0.48, r: 96, speed: 0.6, color: "rgba(56, 232, 255, 0.36)" },
      { rx: 0.62, ry: 0.48, r: 62, speed: -0.85, color: "rgba(245, 185, 66, 0.34)" },
    ],
    hazards: [
      { type: "orbit", rx: 0.62, ry: 0.48, orbitR: 128, r: 14, speed: 1.15, phase: 0 },
      { type: "orbit", rx: 0.62, ry: 0.48, orbitR: 72, r: 13, speed: -1.4, phase: Math.PI },
      { type: "patrol", rx: 0.62, ry: 0.5, rangeX: 170, rangeY: 0, r: 13, speed: 1.35, phase: 0.6 },
    ],
  },
  {
    id: 3,
    name: "Grand Synthesis",
    ratio: 2.1,
    timeLimit: 105,
    nodes: [
      { rx: 0.42, ry: 0.2, r: 19 },
      { rx: 0.68, ry: 0.22, r: 19 },
      { rx: 0.86, ry: 0.44, r: 19 },
      { rx: 0.74, ry: 0.76, r: 19 },
      { rx: 0.46, ry: 0.68, r: 19 },
    ],
    gears: [
      { rx: 0.24, ry: 0.2, r: 46, teeth: 16, speed: 0.72, color: "rgba(245, 185, 66, 0.44)" },
      { rx: 0.33, ry: 0.3, r: 28, teeth: 10, speed: -1.15, color: "rgba(56, 232, 255, 0.4)" },
      { rx: 0.84, ry: 0.22, r: 40, teeth: 14, speed: 0.84, color: "rgba(56, 232, 255, 0.38)" },
      { rx: 0.88, ry: 0.76, r: 34, teeth: 12, speed: -0.95, color: "rgba(245, 185, 66, 0.4)" },
    ],
    platforms: [
      { rx: 0.54, ry: 0.36, w: 86, h: 16, rangeX: 104, rangeY: 0, speed: 1.05, phase: 0.8 },
      { rx: 0.52, ry: 0.7, w: 82, h: 16, rangeX: 0, rangeY: 72, speed: -1.15, phase: 1.7 },
    ],
    rotors: [
      { rx: 0.64, ry: 0.48, r: 112, speed: 0.68, color: "rgba(56, 232, 255, 0.38)" },
      { rx: 0.64, ry: 0.48, r: 78, speed: -0.92, color: "rgba(245, 185, 66, 0.36)" },
      { rx: 0.64, ry: 0.48, r: 46, speed: 1.25, color: "rgba(56, 232, 255, 0.32)" },
    ],
    hazards: [
      { type: "orbit", rx: 0.64, ry: 0.48, orbitR: 138, r: 14, speed: 1.25, phase: 0 },
      { type: "orbit", rx: 0.64, ry: 0.48, orbitR: 88, r: 13, speed: -1.55, phase: 2.1 },
      { type: "orbit", rx: 0.64, ry: 0.48, orbitR: 48, r: 12, speed: 1.9, phase: 4.2 },
      { type: "beam", rx: 0.64, ry: 0.48, length: 270, width: 9, speed: 0.62, phase: 0.3 },
      { type: "beam", rx: 0.64, ry: 0.48, length: 210, width: 8, speed: -0.83, phase: 1.9 },
    ],
  },
];

const ARENA_THEMES = [
  {
    deep: "#071522",
    mid: "#0d2940",
    glow: "rgba(56, 232, 255, 0.16)",
    accent: "rgba(56, 232, 255, 0.2)",
    ring: "rgba(125, 225, 255, 0.09)",
  },
  {
    deep: "#10142b",
    mid: "#20294a",
    glow: "rgba(151, 129, 255, 0.18)",
    accent: "rgba(177, 154, 255, 0.22)",
    ring: "rgba(194, 179, 255, 0.1)",
  },
  {
    deep: "#101522",
    mid: "#30253b",
    glow: "rgba(245, 185, 66, 0.16)",
    accent: "rgba(255, 123, 151, 0.18)",
    ring: "rgba(245, 185, 120, 0.1)",
  },
];

const PROGRESS_STORAGE_KEY = "kinetic_pantograph_progress";
const SETTINGS_STORAGE_KEY = "kinetic_pantograph_settings";
const DEFAULT_SETTINGS = {
  masterSound: true,
  sfxVolume: 0.75,
  musicVolume: 0.4,
  graphicsQuality: "high",
  backgroundAnimations: true,
};

function loadPlayerProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") {
      return { unlockedLevel: 1, completedLevels: [] };
    }

    const completedLevels = Array.isArray(saved.completedLevels)
      ? [...new Set(saved.completedLevels.filter((level) =>
        Number.isInteger(level) && level >= 1 && level <= TOTAL_LEVELS))]
      : [];
    const unlockedLevel = Number.isInteger(saved.unlockedLevel)
      ? Math.max(1, Math.min(TOTAL_LEVELS, saved.unlockedLevel))
      : 1;
    return { unlockedLevel, completedLevels };
  } catch (error) {
    console.warn("Unable to load saved player progress.", error);
    return { unlockedLevel: 1, completedLevels: [] };
  }
}

function loadGameSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") {
      return { ...DEFAULT_SETTINGS };
    }

    const volumeOrDefault = (value, fallback) =>
      Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
    return {
      masterSound: typeof saved.masterSound === "boolean" ? saved.masterSound : DEFAULT_SETTINGS.masterSound,
      sfxVolume: volumeOrDefault(saved.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      musicVolume: volumeOrDefault(saved.musicVolume, DEFAULT_SETTINGS.musicVolume),
      graphicsQuality: saved.graphicsQuality === "low" ? "low" : "high",
      backgroundAnimations: typeof saved.backgroundAnimations === "boolean"
        ? saved.backgroundAnimations
        : DEFAULT_SETTINGS.backgroundAnimations,
    };
  } catch (error) {
    console.warn("Unable to load saved game settings.", error);
    return { ...DEFAULT_SETTINGS };
  }
}

const playerProgress = loadPlayerProgress();
const gameSettings = loadGameSettings();
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let selectedLevel = 1;
let gameActive = false;
let isPaused = false;
let levelCompleted = false;
let gameOver = false;
let hull = 3;
const MAX_HULL = 3;
let lives = 3;
const MAX_LIVES = 3;
let invulnTimer = 0;
let shakeTimer = 0;
let mechTime = 0;
let levelElapsed = 0;
let timeRemaining = 60;
let lastDisplayedTimerSecond = null;
let timerIsUrgent = false;
let lastWarnSec = -1;
let levelScore = 0;
let runResults = [];
let combo = 1;
let comboTimer = 0;
let bestScore = Number(localStorage.getItem("kinetic_pantograph_best") || 0);
let activeNodes = [];
let activeHazards = [];
let activeBonuses = [];
let activePlatforms = [];
let floatingTexts = [];
let outOfOrderCooldown = 0;
let backgroundCanvasDirty = true;
let animationFrameId = null;
let resizeFrameId = null;
let lastTime = performance.now();
const bossState = {
  active: false,
  defeated: false,
  health: 5,
  maxHealth: 5,
  hitCooldown: 0,
  exposed: false,
  wasExposed: false,
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
};

// DOM Elements
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const startBtn = document.getElementById("startBtn");
const backBtn = document.getElementById("backBtn");
const howToBtn = document.getElementById("howToBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const howToModal = document.getElementById("howToModal");
const settingsMenuBtn = document.getElementById("settingsMenuBtn");
const pauseSettingsBtn = document.getElementById("pauseSettingsBtn");
const settingsModal = document.getElementById("settingsModal");
const settingsCloseBtn = document.getElementById("settingsCloseBtn");
const settingsDoneBtn = document.getElementById("settingsDoneBtn");
const resetSettingsBtn = document.getElementById("resetSettingsBtn");
const masterSoundToggle = document.getElementById("masterSoundToggle");
const sfxVolumeInput = document.getElementById("sfxVolumeInput");
const sfxVolumeValue = document.getElementById("sfxVolumeValue");
const musicVolumeInput = document.getElementById("musicVolumeInput");
const musicVolumeValue = document.getElementById("musicVolumeValue");
const graphicsQualitySelect = document.getElementById("graphicsQualitySelect");
const backgroundAnimationsToggle = document.getElementById("backgroundAnimationsToggle");
const hudLevel = document.getElementById("hudLevel");
const hudRatio = document.getElementById("hudRatio");
const hudNodes = document.getElementById("hudNodes");
const hudTime = document.getElementById("hudTime");
const hudScore = document.getElementById("hudScore");
const hudCombo = document.getElementById("hudCombo");
const hudHull = document.getElementById("hudHull");
const hudLives = document.getElementById("hudLives");
const hudProgressDetail = document.getElementById("hudProgressDetail");
const hudProgressTrack = document.getElementById("hudProgressTrack");
const hudProgressFill = document.getElementById("hudProgressFill");
const hudProgressPercent = document.getElementById("hudProgressPercent");
const hudTrace = document.getElementById("hudTrace");
const audioToggleBtn = document.getElementById("audioToggleBtn");
const pauseBtn = document.getElementById("pauseBtn");
const pauseOverlay = document.getElementById("pauseOverlay");
const resumeBtn = document.getElementById("resumeBtn");
const restartBtn = document.getElementById("restartBtn");
const pauseMenuBtn = document.getElementById("pauseMenuBtn");
const levelBanner = document.getElementById("levelBanner");
const objectiveText = document.getElementById("objectiveText");
const bossHud = document.getElementById("bossHud");
const bossHealthText = document.getElementById("bossHealthText");
const bossHealthFill = document.getElementById("bossHealthFill");
const bossHealthTrack = bossHud.querySelector(".boss-health-track");
const arenaWrapper = gameScreen.querySelector(".arena-wrapper");
const touchStick = document.getElementById("touchStick");
const touchStickHandle = document.getElementById("touchStickHandle");
const touchPrecisionBtn = document.getElementById("touchPrecisionBtn");
const touchTraceBtn = document.getElementById("touchTraceBtn");
const levelCards = document.querySelectorAll(".level-card");
const campaignProgressText = document.getElementById("campaignProgressText");
const campaignProgressPercent = document.getElementById("campaignProgressPercent");
const campaignProgressFill = document.getElementById("campaignProgressFill");
const campaignProgressTrack = document.querySelector(".campaign-progress-track");
const startBtnLabel = document.getElementById("startBtnLabel");
const levelOverlay = document.getElementById("levelOverlay");
const completionCard = document.getElementById("completionCard");
const celebrationEmblem = document.getElementById("celebrationEmblem");
const completionRewards = document.getElementById("completionRewards");
const runSummary = document.getElementById("runSummary");
const overlayBadge = document.getElementById("overlayBadge");
const overlayTitle = document.getElementById("overlayTitle");
const overlayStars = document.getElementById("overlayStars");
const overlayText = document.getElementById("overlayText");
const statTime = document.getElementById("statTime");
const statBaseScore = document.getElementById("statBaseScore");
const statTimeReward = document.getElementById("statTimeReward");
const statHullReward = document.getElementById("statHullReward");
const statScore = document.getElementById("statScore");
const statBest = document.getElementById("statBest");
const statRunScore = document.getElementById("statRunScore");
const statRunRewards = document.getElementById("statRunRewards");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const replayLevelBtn = document.getElementById("replayLevelBtn");

const LEVEL_CARD_META = {
  1: "Unlocked",
  2: "Level 2 Boss Challenge",
  3: "Phase 16 Finale",
};

function savePlayerProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(playerProgress));
  } catch (error) {
    console.warn("Unable to save player progress.", error);
  }
}

function renderLevelCards() {
  levelCards.forEach((card) => {
    const levelNum = Number(card.dataset.level);
    const unlocked = levelNum <= playerProgress.unlockedLevel;
    const completed = playerProgress.completedLevels.includes(levelNum);
    const meta = !unlocked
      ? `Complete Level ${levelNum - 1} to unlock`
      : completed
        ? "Replay available"
        : LEVEL_CARD_META[levelNum];
    const status = completed ? "COMPLETED" : unlocked ? "UNLOCKED" : "LOCKED";
    const completion = completed ? 100 : 0;
    const levelName = card.querySelector(".level-name").textContent;

    card.disabled = !unlocked;
    card.classList.toggle("locked", !unlocked);
    card.classList.toggle("completed", completed);
    card.classList.toggle("selected", levelNum === selectedLevel);
    card.querySelector(".level-status").textContent = status;
    card.querySelector(".level-progress-text").textContent = `${completion}% COMPLETE`;
    card.querySelector(".level-progress-fill").style.width = `${completion}%`;
    card.querySelector(".level-meta").textContent = meta;
    card.setAttribute("aria-pressed", String(levelNum === selectedLevel));
    card.setAttribute("aria-label", `Level ${levelNum}: ${levelName}. ${status.toLowerCase()}. ${completion}% complete. ${meta}`);
  });

  const completedCount = playerProgress.completedLevels.length;
  const completionPercent = Math.round((completedCount / TOTAL_LEVELS) * 100);
  campaignProgressText.textContent = `${completedCount} / ${TOTAL_LEVELS} levels completed`;
  campaignProgressPercent.textContent = `${completionPercent}%`;
  campaignProgressFill.style.width = `${completionPercent}%`;
  campaignProgressTrack.setAttribute("aria-valuenow", String(completedCount));
  campaignProgressTrack.setAttribute("aria-valuetext", `${completedCount} of ${TOTAL_LEVELS} levels completed`);
  startBtnLabel.textContent = `Start Level ${selectedLevel}`;
}

function recordLevelCompletion() {
  playerProgress.completedLevels = [...new Set([...playerProgress.completedLevels, selectedLevel])]
    .sort((a, b) => a - b);
  playerProgress.unlockedLevel = Math.max(
    playerProgress.unlockedLevel,
    Math.min(TOTAL_LEVELS, selectedLevel + 1)
  );
  savePlayerProgress();
  renderLevelCards();
}

// ============================================
// Phase 24: Web Audio Sound Effects, Level Music & Audio Transitions
// ============================================
let audioCtx = null;
let masterGainNode = null;
let sfxGainNode = null;
let musicGainNode = null;
let musicTrackGains = [];
let audioEnabled = gameSettings.masterSound;
let musicInterval = null;
let musicStep = 0;
let activeMusicTrack = null;
let settingsReturnFocus = null;

const MUSIC_TRACKS = [
  {
    tempo: 470,
    lead: [261.63, 329.63, 392, 329.63, 293.66, 349.23, 392, 329.63],
    bass: [130.81, 146.83, 164.81, 146.83],
    chords: [
      [261.63, 329.63, 392],
      [293.66, 349.23, 440],
    ],
  },
  {
    tempo: 390,
    lead: [196, 246.94, 293.66, 369.99, 329.63, 293.66, 246.94, 220],
    bass: [98, 123.47, 146.83, 110],
    chords: [
      [196, 246.94, 293.66],
      [220, 261.63, 329.63],
    ],
  },
  {
    tempo: 330,
    lead: [220, 329.63, 440, 523.25, 440, 587.33, 659.25, 523.25],
    bass: [110, 146.83, 164.81, 130.81],
    chords: [
      [220, 329.63, 440],
      [261.63, 329.63, 523.25],
    ],
  },
];

function saveGameSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(gameSettings));
  } catch (error) {
    console.warn("Unable to save game settings.", error);
  }
}

function updateSettingsUI() {
  masterSoundToggle.checked = audioEnabled;
  sfxVolumeInput.value = String(gameSettings.sfxVolume);
  sfxVolumeValue.value = `${Math.round(gameSettings.sfxVolume * 100)}%`;
  musicVolumeInput.value = String(gameSettings.musicVolume);
  musicVolumeValue.value = `${Math.round(gameSettings.musicVolume * 100)}%`;
  graphicsQualitySelect.value = gameSettings.graphicsQuality;
  backgroundAnimationsToggle.checked = gameSettings.backgroundAnimations;
  audioToggleBtn.textContent = audioEnabled ? "\uD83D\uDD0A Audio" : "\uD83D\uDD07 Muted";
  audioToggleBtn.title = audioEnabled ? "Mute all game audio" : "Enable game audio";
  audioToggleBtn.setAttribute("aria-pressed", String(audioEnabled));
}

function updateArenaVisualSettings() {
  arenaWrapper.classList.toggle("static-atmosphere", !backgroundMotionEnabled());
  backgroundCanvasDirty = true;
  scheduleAnimationFrame();
}

function backgroundMotionEnabled() {
  return gameSettings.backgroundAnimations && !reducedMotionQuery.matches;
}

if (typeof reducedMotionQuery.addEventListener === "function") {
  reducedMotionQuery.addEventListener("change", updateArenaVisualSettings);
} else {
  reducedMotionQuery.addListener(updateArenaVisualSettings);
}

function applyMasterSound(enabled) {
  audioEnabled = enabled;
  gameSettings.masterSound = enabled;
  if (enabled) {
    const ctx = ensureAudio();
    if (ctx && masterGainNode) {
      rampAudioGain(masterGainNode, 1, 0.04);
    }
    if (gameActive) startMusicLoop(selectedLevel - 1);
  } else {
    if (masterGainNode) rampAudioGain(masterGainNode, 0, 0.035);
    stopMusicLoop(0.18);
  }
}

function rampAudioGain(gainNode, value, timeConstant) {
  if (!audioCtx || !gainNode) return;
  const now = audioCtx.currentTime;
  const parameter = gainNode.gain;
  if (typeof parameter.cancelAndHoldAtTime === "function") {
    parameter.cancelAndHoldAtTime(now);
  } else {
    parameter.cancelScheduledValues(now);
  }
  parameter.setTargetAtTime(value, now, timeConstant);
}

function updateAudioMix() {
  rampAudioGain(sfxGainNode, gameSettings.sfxVolume, 0.04);
  rampAudioGain(musicGainNode, gameSettings.musicVolume, 0.08);
}

function setMasterSound(enabled) {
  applyMasterSound(enabled);
  updateSettingsUI();
  updateArenaVisualSettings();
  saveGameSettings();
}

function openSettings(trigger) {
  settingsReturnFocus = trigger;
  updateSettingsUI();
  settingsModal.hidden = false;
  masterSoundToggle.focus();
}

function closeSettings() {
  settingsModal.hidden = true;
  if (settingsReturnFocus) {
    settingsReturnFocus.focus();
    settingsReturnFocus = null;
  }
}

function ensureAudio() {
  if (!audioEnabled) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (!masterGainNode) {
    masterGainNode = audioCtx.createGain();
    masterGainNode.connect(audioCtx.destination);
    sfxGainNode = audioCtx.createGain();
    sfxGainNode.gain.value = gameSettings.sfxVolume;
    sfxGainNode.connect(masterGainNode);
    musicGainNode = audioCtx.createGain();
    musicGainNode.gain.value = gameSettings.musicVolume;
    musicGainNode.connect(masterGainNode);
    musicTrackGains = MUSIC_TRACKS.map(() => {
      const trackGain = audioCtx.createGain();
      trackGain.gain.value = 0;
      trackGain.connect(musicGainNode);
      return trackGain;
    });
    masterGainNode.gain.value = audioEnabled ? 1 : 0;
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => { });
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", volume = 0.08, slideTo = null, bus = "sfx", trackIndex = activeMusicTrack) {
  if (volume <= 0) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const outputNode = bus === "music"
    ? musicTrackGains[trackIndex] || musicGainNode
    : sfxGainNode;
  if (!outputNode) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }
  const attack = Math.min(0.012, duration * 0.2);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(outputNode);
  osc.start(now);
  osc.stop(now + duration);
}

function playSfxSequence(notes) {
  notes.forEach((note) => {
    setTimeout(() => {
      playTone(note.freq, note.duration, note.type, note.volume, note.slideTo);
    }, note.delay || 0);
  });
}

function playSfx(name) {
  if (!audioEnabled) return;
  switch (name) {
    case "click":
      playTone(520, 0.055, "triangle", 0.045, 720);
      break;
    case "node":
      playSfxSequence([
        { freq: 440, duration: 0.16, type: "sine", volume: 0.075, slideTo: 554 },
        { freq: 659.25, duration: 0.19, type: "triangle", volume: 0.065, delay: 55, slideTo: 880 },
        { freq: 880, duration: 0.2, type: "sine", volume: 0.035, delay: 105 },
      ]);
      break;
    case "bonus":
      playSfxSequence([523.25, 659.25, 783.99, 1046.5].map((freq, index) => ({
        freq,
        duration: 0.18,
        type: index === 2 ? "triangle" : "sine",
        volume: 0.065 - index * 0.008,
        delay: index * 48,
      })));
      break;
    case "hit":
      playTone(155, 0.28, "sawtooth", 0.085, 48);
      playTone(92, 0.2, "triangle", 0.04, 55);
      break;
    case "warn":
      playTone(294, 0.11, "triangle", 0.045, 220);
      setTimeout(() => playTone(220, 0.13, "sine", 0.035, 185), 105);
      break;
    case "win":
      playSfxSequence([523.25, 659.25, 783.99, 1046.5].map((freq, index) => ({
        freq,
        duration: 0.34,
        type: index === 3 ? "sine" : "triangle",
        volume: 0.075,
        delay: index * 110,
      })));
      break;
    case "gameover":
      playSfxSequence([320, 260, 190].map((freq, index) => ({
        freq,
        duration: 0.29,
        type: index === 2 ? "sawtooth" : "triangle",
        volume: 0.06,
        delay: index * 145,
      })));
      break;
    case "trace":
      playTone(player.traceOn ? 620 : 380, 0.085, "sine", 0.05);
      break;
    case "start":
      playSfxSequence([
        { freq: 392, duration: 0.2, type: "triangle", volume: 0.055 },
        { freq: 523.25, duration: 0.28, type: "sine", volume: 0.065, delay: 75 },
      ]);
      break;
    case "pause":
      playTone(440, 0.11, "triangle", 0.045, 330);
      break;
    case "resume":
      playTone(330, 0.14, "triangle", 0.045, 494);
      break;
  }
}

function playMusicStep() {
  if (!audioEnabled || !gameActive || isPaused || levelCompleted || gameOver || activeMusicTrack === null) return;
  const track = MUSIC_TRACKS[activeMusicTrack];
  if (!track) return;
  const step = musicStep;
  const beatSeconds = track.tempo / 1000;
  const lead = track.lead[step % track.lead.length];
  playTone(lead, beatSeconds * 0.82, step % 4 === 2 ? "triangle" : "sine", 0.052, null, "music", activeMusicTrack);
  if (step % 2 === 0) {
    const bass = track.bass[(step / 2) % track.bass.length];
    playTone(bass, beatSeconds * 1.7, "triangle", 0.035, null, "music", activeMusicTrack);
  }
  if (step % 4 === 0) {
    const chord = track.chords[(step / 4) % track.chords.length];
    chord.forEach((freq) => {
      playTone(freq, beatSeconds * 3.7, "sine", 0.012, null, "music", activeMusicTrack);
    });
  }
  musicStep += 1;
}

function startMusicLoop(trackIndex = selectedLevel - 1) {
  if (!audioEnabled) return;
  const ctx = ensureAudio();
  if (!ctx || !musicTrackGains[trackIndex]) return;
  const trackChanged = activeMusicTrack !== trackIndex;
  if (trackChanged) {
    if (activeMusicTrack !== null && musicTrackGains[activeMusicTrack]) {
      rampAudioGain(musicTrackGains[activeMusicTrack], 0, 0.38);
    }
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
    activeMusicTrack = trackIndex;
    musicStep = 0;
  }
  const shouldPlay = gameActive && !isPaused && !levelCompleted && !gameOver;
  rampAudioGain(musicTrackGains[trackIndex], shouldPlay ? 1 : 0, 0.38);
  if (musicInterval) return;
  playMusicStep();
  musicInterval = setInterval(() => {
    playMusicStep();
  }, MUSIC_TRACKS[trackIndex].tempo);
}

function fadeMusicOut(timeConstant = 0.35) {
  if (activeMusicTrack !== null && musicTrackGains[activeMusicTrack]) {
    rampAudioGain(musicTrackGains[activeMusicTrack], 0, timeConstant);
  }
  activeMusicTrack = null;
  musicStep = 0;
}

function stopMusicLoop(timeConstant = 0.35) {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  fadeMusicOut(timeConstant);
}

if (audioToggleBtn) {
  audioToggleBtn.addEventListener("click", () => {
    setMasterSound(!audioEnabled);
    if (audioEnabled) {
      playSfx("click");
    }
  });
}

settingsMenuBtn.addEventListener("click", () => openSettings(settingsMenuBtn));
pauseSettingsBtn.addEventListener("click", () => openSettings(pauseSettingsBtn));
settingsCloseBtn.addEventListener("click", closeSettings);
settingsDoneBtn.addEventListener("click", closeSettings);
settingsModal.addEventListener("click", (event) => {
  if (event.target === settingsModal) closeSettings();
});

masterSoundToggle.addEventListener("change", () => setMasterSound(masterSoundToggle.checked));
sfxVolumeInput.addEventListener("input", () => {
  gameSettings.sfxVolume = Number(sfxVolumeInput.value);
  updateAudioMix();
  updateSettingsUI();
});
sfxVolumeInput.addEventListener("change", saveGameSettings);
musicVolumeInput.addEventListener("input", () => {
  gameSettings.musicVolume = Number(musicVolumeInput.value);
  updateAudioMix();
  updateSettingsUI();
});
musicVolumeInput.addEventListener("change", saveGameSettings);
graphicsQualitySelect.addEventListener("change", () => {
  gameSettings.graphicsQuality = graphicsQualitySelect.value;
  resizeBgCanvas();
  if (gameActive) resizeGameCanvas();
  scheduleAnimationFrame();
  saveGameSettings();
});
backgroundAnimationsToggle.addEventListener("change", () => {
  gameSettings.backgroundAnimations = backgroundAnimationsToggle.checked;
  updateArenaVisualSettings();
  saveGameSettings();
});
resetSettingsBtn.addEventListener("click", () => {
  Object.assign(gameSettings, DEFAULT_SETTINGS);
  applyMasterSound(gameSettings.masterSound);
  updateAudioMix();
  updateSettingsUI();
  updateArenaVisualSettings();
  resizeBgCanvas();
  if (gameActive) resizeGameCanvas();
  saveGameSettings();
});
updateSettingsUI();
updateArenaVisualSettings();

// Level Selection (Strictly 1 to 3)
renderLevelCards();
levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const levelNum = Number(card.dataset.level);
    if (levelNum < 1 || levelNum > playerProgress.unlockedLevel) return;
    selectedLevel = levelNum;
    renderLevelCards();
  });
});

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function getNextTargetNode() {
  return activeNodes.find((n) => !n.activated) || null;
}

function updateObjectiveHUD(message) {
  if (message) {
    objectiveText.textContent = message;
    return;
  }
  const next = getNextTargetNode();
  if (!next) {
    objectiveText.textContent = "Objective: Complete!";
  } else if (selectedLevel === 1) {
    objectiveText.textContent = `Objective: Lock Node ${next.id} (${activeNodes.filter((n) => n.activated).length}/${activeNodes.length})`;
  } else if (selectedLevel === 2) {
    objectiveText.textContent = `Objective: Charge all ${activeNodes.length} Nodes (${activeNodes.filter((n) => n.activated).length}/${activeNodes.length})`;
  } else {
    objectiveText.textContent = next
      ? `Phase 1/2 · Trace Relay ${next.id} in order (${activeNodes.filter((n) => n.activated).length}/${activeNodes.length})`
      : bossState.active
        ? `Phase 2/2 · Strike the exposed core (${bossState.health} hits left)`
        : "Phase 2/2 · Synthesis core unlocking...";
  }
}

function updateNodesHUD() {
  const done = activeNodes.filter((n) => n.activated).length;
  hudNodes.textContent = `${done} / ${activeNodes.length}`;
  hudScore.textContent = String(levelScore);
  updateLevelProgressHUD();
  updateObjectiveHUD();
}

function updateCountdownHUD(seconds) {
  const displayedSecond = Math.ceil(seconds);
  if (displayedSecond === lastDisplayedTimerSecond) return;
  lastDisplayedTimerSecond = displayedSecond;
  hudTime.textContent = formatTime(displayedSecond);
  const urgent = displayedSecond <= 15;
  if (timerIsUrgent !== urgent) {
    hudTime.classList.toggle("urgent", urgent);
    timerIsUrgent = urgent;
  }
}

function updateLevelProgressHUD() {
  const completedNodes = activeNodes.filter((node) => node.activated).length;
  const bossSteps = selectedLevel > 1 ? bossState.maxHealth : 0;
  const completedBossSteps = selectedLevel > 1
    ? bossState.maxHealth - bossState.health
    : 0;
  const totalSteps = activeNodes.length + bossSteps;
  const completedSteps = Math.min(totalSteps, completedNodes + completedBossSteps);
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  hudProgressDetail.textContent = `${completedSteps} / ${totalSteps} STEPS`;
  hudProgressPercent.textContent = `${progress}%`;
  hudProgressFill.style.width = `${progress}%`;
  hudProgressTrack.setAttribute("aria-valuenow", String(progress));
  hudProgressTrack.setAttribute(
    "aria-valuetext",
    `Level ${selectedLevel}: ${completedSteps} of ${totalSteps} objective steps complete (${progress}%)`
  );
}

function updateHullHUD() {
  hudHull.textContent = "\u2665".repeat(Math.max(0, hull)) + "\u2661".repeat(Math.max(0, MAX_HULL - hull));
  hudHull.setAttribute("aria-label", `Health: ${hull} of ${MAX_HULL}`);
}

function updateLivesHUD() {
  hudLives.textContent = String(lives);
  hudLives.setAttribute("aria-label", `Lives: ${lives} of ${MAX_LIVES}`);
}

function updateComboHUD() {
  hudCombo.textContent = `x${combo}`;
}

function spawnFloatingText(x, y, text, color) {
  floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
}

function saveBestScore() {
  if (levelScore > bestScore) {
    bestScore = levelScore;
    try {
      localStorage.setItem("kinetic_pantograph_best", String(bestScore));
    } catch (_) {
      // Ignore storage restrictions
    }
  }
  statBest.textContent = String(bestScore);
}

function triggerGameOver(badge = "HULL BREACHED", message = "Avoid the orbiting saw drones while guiding your stylus to the nodes.") {
  gameOver = true;
  stopMusicLoop();
  playSfx("gameover");
  saveBestScore();
  completionCard.classList.remove("level-complete", "final-victory");
  completionCard.classList.add("game-over-card");
  levelOverlay.classList.remove("victory-overlay");
  celebrationEmblem.hidden = true;
  completionRewards.hidden = true;
  runSummary.hidden = true;
  overlayBadge.textContent = badge;
  overlayTitle.textContent = badge === "TIME EXPIRED" ? "Time's Up!" : "Game Over";
  overlayStars.textContent = "\u2606\u2606\u2606";
  overlayText.textContent = message;
  statTime.textContent = formatTime(levelElapsed);
  statScore.textContent = String(levelScore);
  nextLevelBtn.textContent = "Restart Run";
  replayLevelBtn.textContent = "Main Menu";
  levelOverlay.hidden = false;
  nextLevelBtn.focus();
}

function initLevelPuzzle() {
  const info = LEVELS[selectedLevel - 1];
  levelCompleted = false;
  gameOver = false;
  hull = MAX_HULL;
  invulnTimer = selectedLevel >= 2 ? 1.8 : 0;
  shakeTimer = 0;
  levelElapsed = 0;
  timeRemaining = info.timeLimit || 60;
  lastWarnSec = -1;
  levelScore = 0;
  combo = 1;
  comboTimer = 0;
  outOfOrderCooldown = 0;
  floatingTexts = [];
  bossState.active = false;
  bossState.defeated = false;
  bossState.maxHealth = selectedLevel === 3 ? 3 : 5;
  bossState.health = bossState.maxHealth;
  bossState.hitCooldown = 0;
  bossState.exposed = false;
  bossState.wasExposed = false;
  bossHud.hidden = true;
  bossHud.querySelector(".boss-label").textContent = "GEARWARDEN CORE";
  levelOverlay.hidden = true;
  nextLevelBtn.textContent = "Next Level \u2192";
  replayLevelBtn.textContent = "Replay";
  lastDisplayedTimerSecond = null;
  timerIsUrgent = false;
  hudTime.classList.remove("urgent");
  updateCountdownHUD(timeRemaining);
  updateHullHUD();
  updateLivesHUD();
  updateComboHUD();
  activeNodes = info.nodes.map((n, idx) => ({
    id: idx + 1,
    rx: n.rx,
    ry: n.ry,
    r: n.r,
    activated: false,
    charge: 0,
    pulsePhase: idx * 1.1,
  }));
  activeHazards = (info.hazards || []).map((h) => ({
    ...h,
    x: h.rx * gW,
    y: h.ry * gH,
  }));
  activePlatforms = (info.platforms || []).map((p) => ({
    ...p,
    x: p.rx * gW,
    y: p.ry * gH,
    vx: 0,
    vy: 0,
    engaged: false,
  }));
  activeBonuses = [
    { rx: 0.48, ry: 0.44, r: 12, collected: false, phase: 0 },
    { rx: 0.78, ry: 0.36, r: 12, collected: false, phase: 1.7 },
  ];
  if (selectedLevel >= 2) {
    activeBonuses.push({ rx: 0.66, ry: 0.78, r: 12, collected: false, phase: 3.1, kind: "shard" });
    // Phase 12: Level 2 collectible micro-gears & hidden cloaked relic
    activeBonuses.push(
      { rx: 0.34, ry: 0.64, r: 10, collected: false, phase: 0.8, kind: "microgear" },
      { rx: 0.56, ry: 0.46, r: 10, collected: false, phase: 2.1, kind: "microgear" },
      { rx: 0.86, ry: 0.48, r: 10, collected: false, phase: 3.6, kind: "microgear" },
      { rx: 0.22, ry: 0.44, r: 13, collected: false, phase: 1.2, kind: "hidden" }
    );
  }
  updateNodesHUD();
}

function updateBossHUD() {
  bossHealthText.textContent = `${bossState.health} / ${bossState.maxHealth}`;
  bossHealthFill.style.width = `${(bossState.health / bossState.maxHealth) * 100}%`;
  bossHealthTrack.setAttribute("aria-valuemax", String(bossState.maxHealth));
  bossHealthTrack.setAttribute("aria-valuenow", String(bossState.health));
  updateLevelProgressHUD();
}

function beginLevelTwoBoss() {
  if (bossState.active || selectedLevel !== 2) return;
  bossState.active = true;
  bossState.x = gW * 0.62;
  bossState.y = gH * 0.48;
  bossState.targetX = bossState.x + 52;
  bossState.targetY = bossState.y;
  bossHud.hidden = false;
  updateBossHUD();
  updateObjectiveHUD("Boss: Strike the exposed Gearwarden core!");
  activeHazards.push(
    { type: "orbit", rx: 0.62, ry: 0.48, orbitR: 82, r: 12, speed: 1.65, phase: 0, x: bossState.x, y: bossState.y },
    { type: "orbit", rx: 0.62, ry: 0.48, orbitR: 82, r: 12, speed: -1.65, phase: Math.PI, x: bossState.x, y: bossState.y }
  );
  playSfx("warn");
}

function beginLevelThreeCore() {
  if (bossState.active || selectedLevel !== 3) return;
  bossState.active = true;
  bossState.x = gW * 0.64;
  bossState.y = gH * 0.48;
  bossState.targetX = bossState.x + 52;
  bossState.targetY = bossState.y;
  bossHud.querySelector(".boss-label").textContent = "SYNTHESIS CORE";
  bossHud.hidden = false;
  updateBossHUD();
  updateObjectiveHUD("Final mission: strike the core only during its brief gold window!");
  playSfx("warn");
}

function triggerLevelComplete() {
  if (levelCompleted || gameOver) return;
  levelCompleted = true;
  updateLevelProgressHUD();
  stopMusicLoop();
  recordLevelCompletion();
  playSfx("win");
  const baseScore = levelScore;
  const timeBonus = Math.max(0, Math.round(300 - levelElapsed * 6));
  const hullBonus = hull === MAX_HULL ? 250 : 0;
  levelScore += timeBonus + hullBonus;
  hudScore.textContent = String(levelScore);
  saveBestScore();

  const previousResult = runResults.findIndex((result) => result.level === selectedLevel);
  const levelResult = { level: selectedLevel, score: levelScore, rewards: timeBonus + hullBonus };
  if (previousResult >= 0) {
    runResults[previousResult] = levelResult;
  } else {
    runResults.push(levelResult);
  }
  const runScore = runResults.reduce((total, result) => total + result.score, 0);
  const runRewards = runResults.reduce((total, result) => total + result.rewards, 0);

  const stars = selectedLevel === 3
    ? levelElapsed <= 45 ? 3 : levelElapsed <= 75 ? 2 : 1
    : levelElapsed <= 15 ? 3 : levelElapsed <= 30 ? 2 : 1;
  overlayStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
  statTime.textContent = formatTime(levelElapsed);
  statBaseScore.textContent = String(baseScore);
  statTimeReward.textContent = `+${timeBonus}`;
  statHullReward.textContent = `+${hullBonus}`;
  statScore.textContent = String(levelScore);
  statRunScore.textContent = String(runScore);
  statRunRewards.textContent = `+${runRewards}`;

  const isFinal = selectedLevel >= TOTAL_LEVELS;
  const bossVictory = selectedLevel === 2 && bossState.defeated;
  completionCard.classList.remove("game-over-card");
  completionCard.classList.add("level-complete");
  completionCard.classList.toggle("final-victory", isFinal);
  levelOverlay.classList.toggle("victory-overlay", isFinal);
  celebrationEmblem.hidden = false;
  completionRewards.hidden = false;
  runSummary.hidden = false;
  overlayBadge.textContent = isFinal ? "ALL 3 LEVELS COMPLETE" : bossVictory ? "GEARWARDEN DEFEATED" : "MECHANISM SYNCED";
  overlayTitle.textContent = isFinal
    ? "Grand Synthesis Achieved!"
    : bossVictory
      ? "Boss Challenge Won!"
      : `Level ${selectedLevel} Complete!`;
  overlayText.textContent = isFinal
    ? `All three mechanisms aligned. Your final run score is ${runScore}.`
    : bossVictory
      ? `Gearwarden defeated. Level ${selectedLevel + 1} is unlocked.`
      : `Level ${selectedLevel} complete. Level ${selectedLevel + 1} is unlocked.`;
  nextLevelBtn.textContent = isFinal ? "Back to Menu" : "Next Level \u2192";
  levelOverlay.hidden = false;
  nextLevelBtn.focus();
}

nextLevelBtn.addEventListener("click", () => {
  if (gameOver) {
    lives = MAX_LIVES;
    runResults = [];
    selectedLevel = 1;
    levelCards.forEach((c) => c.classList.toggle("selected", Number(c.dataset.level) === selectedLevel));
    updateLivesHUD();
    showGameScreen();
    return;
  }
  if (selectedLevel < TOTAL_LEVELS) {
    selectedLevel += 1;
    levelCards.forEach((c) => c.classList.toggle("selected", Number(c.dataset.level) === selectedLevel));
    showGameScreen();
  } else {
    showStartScreen();
  }
});

replayLevelBtn.addEventListener("click", () => {
  if (gameOver) {
    showStartScreen();
    return;
  }
  initLevelPuzzle();
  resetPlayer();
  gameCanvas.focus();
  scheduleAnimationFrame(true);
});

function pauseGame() {
  if (!gameActive || levelCompleted || gameOver || isPaused) return;
  isPaused = true;
  clearKeys();
  if (activeMusicTrack !== null) {
    rampAudioGain(musicTrackGains[activeMusicTrack], 0, 0.24);
  }
  pauseOverlay.hidden = false;
  playSfx("pause");
}

function resumeGame() {
  if (!isPaused) return;
  isPaused = false;
  pauseOverlay.hidden = true;
  startMusicLoop(selectedLevel - 1);
  playSfx("resume");
  gameCanvas.focus();
  scheduleAnimationFrame(true);
}

function restartCurrentLevel() {
  isPaused = false;
  pauseOverlay.hidden = true;
  initLevelPuzzle();
  resetPlayer();
  startMusicLoop(selectedLevel - 1);
  playSfx("click");
  gameCanvas.focus();
  scheduleAnimationFrame(true);
}

if (pauseBtn) pauseBtn.addEventListener("click", () => (isPaused ? resumeGame() : pauseGame()));
if (resumeBtn) resumeBtn.addEventListener("click", resumeGame);
if (restartBtn) restartBtn.addEventListener("click", restartCurrentLevel);
if (pauseMenuBtn) pauseMenuBtn.addEventListener("click", showStartScreen);

function showGameScreen() {
  clearKeys();
  if (selectedLevel > playerProgress.unlockedLevel) {
    selectedLevel = playerProgress.unlockedLevel;
  }
  renderLevelCards();
  const info = LEVELS[selectedLevel - 1];
  hudLevel.textContent = `${info.id} / ${TOTAL_LEVELS}`;
  hudRatio.textContent = `${info.ratio.toFixed(1)}\u00d7`;
  levelBanner.textContent = `Level ${info.id}: ${info.name}`;
  arenaWrapper.dataset.level = String(info.id);

  startScreen.classList.remove("active");
  gameScreen.classList.add("active");
  arenaWrapper.classList.remove("arena-enter");
  void arenaWrapper.offsetWidth;
  arenaWrapper.classList.add("arena-enter");
  gameActive = true;
  isPaused = false;
  pauseOverlay.hidden = true;

  resizeGameCanvas();
  initLevelPuzzle();
  resetPlayer();
  updateTraceHUD();
  ensureAudio();
  playSfx("start");
  startMusicLoop(selectedLevel - 1);
  gameCanvas.focus();
  scheduleAnimationFrame(true);
}

function showStartScreen() {
  gameActive = false;
  isPaused = false;
  pauseOverlay.hidden = true;
  levelOverlay.hidden = true;
  stopMusicLoop();
  clearKeys();
  gameScreen.classList.remove("active");
  startScreen.classList.add("active");
  backgroundCanvasDirty = true;
  scheduleAnimationFrame(true);
}

startBtn.addEventListener("click", () => {
  runResults = [];
  lives = MAX_LIVES;
  updateLivesHUD();
  showGameScreen();
});
backBtn.addEventListener("click", showStartScreen);

howToBtn.addEventListener("click", () => {
  howToModal.hidden = false;
});

closeModalBtn.addEventListener("click", () => {
  howToModal.hidden = true;
});

howToModal.addEventListener("click", (e) => {
  if (e.target === howToModal) {
    howToModal.hidden = true;
  }
});

// ============================================
// Phase 1: Animated Kinetic Background Canvas
// ============================================
const bgCanvas = document.getElementById("bgCanvas");
const bgCtx = bgCanvas.getContext("2d");
let bgGridPattern = null;

let bgW = 0;
let bgH = 0;
let bgTime = 0;
const bgTrail = [];
const BG_MAX_TRAIL = 220;

const bgParticles = Array.from({ length: 36 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 1 + Math.random() * 2,
  speed: 0.00015 + Math.random() * 0.00025,
  alpha: 0.15 + Math.random() * 0.35,
}));

function resizeBgCanvas() {
  const dpr = getCanvasPixelRatio();
  bgW = window.innerWidth;
  bgH = window.innerHeight;
  bgCanvas.width = bgW * dpr;
  bgCanvas.height = bgH * dpr;
  bgCanvas.style.width = `${bgW}px`;
  bgCanvas.style.height = `${bgH}px`;
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  bgGridPattern = createBlueprintGridPattern(bgCtx, 48, 0.06);
  backgroundCanvasDirty = true;
}

function getCanvasPixelRatio() {
  return gameSettings.graphicsQuality === "low"
    ? 1
    : Math.min(window.devicePixelRatio || 1, 2);
}

function drawBlueprintGrid(context, w, h, step = 48, alpha = 0.06) {
  context.save();
  context.strokeStyle = `rgba(56, 232, 255, ${alpha})`;
  context.lineWidth = 1;

  for (let x = 0; x <= w; x += step) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, h);
    context.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(w, y);
    context.stroke();
  }

  context.strokeStyle = `rgba(56, 232, 255, ${alpha * 1.9})`;
  const major = step * 4;
  for (let x = 0; x <= w; x += major) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, h);
    context.stroke();
  }
  for (let y = 0; y <= h; y += major) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(w, y);
    context.stroke();
  }
  context.restore();
}

function createBlueprintGridPattern(context, step, alpha) {
  const tileSize = step * 4;
  const tile = document.createElement("canvas");
  tile.width = tileSize;
  tile.height = tileSize;
  const tileContext = tile.getContext("2d");
  if (!tileContext) return null;
  drawBlueprintGrid(tileContext, tileSize, tileSize, step, alpha);
  return context.createPattern(tile, "repeat");
}

function drawGear(context, cx, cy, radius, teeth, angle, color) {
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  context.strokeStyle = color;
  context.lineWidth = 1.6;
  context.shadowColor = color;
  context.shadowBlur = gameSettings.graphicsQuality === "high" ? 7 : 0;

  context.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const a2 = a1 + (0.28 / teeth) * Math.PI * 2;
    const a3 = a1 + (0.5 / teeth) * Math.PI * 2;
    const a4 = a1 + (0.78 / teeth) * Math.PI * 2;
    const rOut = radius + 9;
    const rIn = radius - 3;

    if (i === 0) context.moveTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    context.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    context.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
    context.lineTo(Math.cos(a4) * rIn, Math.sin(a4) * rIn);
  }
  context.closePath();
  context.stroke();
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  context.stroke();

  context.lineWidth = Math.max(1, radius * 0.035);
  context.globalAlpha = 0.82;
  for (let i = 0; i < 4; i++) {
    const spokeAngle = i * Math.PI / 2;
    context.beginPath();
    context.moveTo(Math.cos(spokeAngle) * radius * 0.18, Math.sin(spokeAngle) * radius * 0.18);
    context.lineTo(Math.cos(spokeAngle) * radius * 0.48, Math.sin(spokeAngle) * radius * 0.48);
    context.stroke();
  }
  context.globalAlpha = 1;
  context.fillStyle = "#0b1f36";
  context.beginPath();
  context.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = color;
  context.lineWidth = Math.max(1, radius * 0.04);
  context.beginPath();
  context.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#edf6ff";
  context.beginPath();
  context.arc(0, 0, Math.max(1.5, radius * 0.045), 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawBgPantograph() {
  const scale = Math.min(bgW, bgH) / 760;
  const anchorX = bgW * 0.2;
  const anchorY = bgH * 0.72;
  const centerX = bgW * 0.5;
  const centerY = bgH * 0.5;
  const pX = centerX + Math.sin(bgTime * 0.9) * 140 * scale;
  const pY = centerY + Math.sin(bgTime * 1.8) * 85 * scale;

  const dX = anchorX + (pX - anchorX) * 0.5;
  const dY = anchorY + (pY - anchorY) * 0.5;

  const dx = dX - anchorX;
  const dy = dY - anchorY;
  const armLen = Math.hypot(dx, dy) || 1;
  const nx = -dy / armLen;
  const ny = dx / armLen;
  const offset = 52 * scale;

  const jointA = { x: (anchorX + dX) * 0.5 + nx * offset, y: (anchorY + dY) * 0.5 + ny * offset };
  const jointB = { x: (dX + pX) * 0.5 + nx * offset, y: (dY + pY) * 0.5 + ny * offset };

  bgTrail.push({ x: pX, y: pY });
  if (bgTrail.length > BG_MAX_TRAIL) bgTrail.shift();

  if (bgTrail.length > 2) {
    bgCtx.save();
    for (let i = 1; i < bgTrail.length; i++) {
      const ratio = i / bgTrail.length;
      bgCtx.strokeStyle = `rgba(56, 232, 255, ${ratio * 0.42})`;
      bgCtx.lineWidth = 1 + ratio * 2.2;
      bgCtx.beginPath();
      bgCtx.moveTo(bgTrail[i - 1].x, bgTrail[i - 1].y);
      bgCtx.lineTo(bgTrail[i].x, bgTrail[i].y);
      bgCtx.stroke();
    }
    bgCtx.restore();
  }

  bgCtx.save();
  bgCtx.lineCap = "round";
  const bar = (a, b, color, w) => {
    bgCtx.strokeStyle = color;
    bgCtx.lineWidth = w;
    bgCtx.beginPath();
    bgCtx.moveTo(a.x, a.y);
    bgCtx.lineTo(b.x, b.y);
    bgCtx.stroke();
  };

  const anchor = { x: anchorX, y: anchorY };
  const driver = { x: dX, y: dY };
  const stylus = { x: pX, y: pY };

  bar(anchor, jointA, "rgba(245, 185, 66, 0.35)", 5);
  bar(jointA, driver, "rgba(245, 185, 66, 0.35)", 5);
  bar(jointA, jointB, "rgba(56, 232, 255, 0.35)", 4);
  bar(jointB, stylus, "rgba(56, 232, 255, 0.4)", 4);
  bar(driver, jointB, "rgba(245, 185, 66, 0.25)", 3);

  const joint = (pt, r, stroke) => {
    bgCtx.fillStyle = "#0b1f36";
    bgCtx.strokeStyle = stroke;
    bgCtx.lineWidth = 2;
    bgCtx.beginPath();
    bgCtx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.stroke();
  };

  joint(anchor, 8, "#f5b942");
  joint(jointA, 5.5, "#f5b942");
  joint(driver, 6, "#38e8ff");
  joint(jointB, 5.5, "#38e8ff");

  const glow = bgCtx.createRadialGradient(pX, pY, 2, pX, pY, 22);
  glow.addColorStop(0, "rgba(56, 232, 255, 0.95)");
  glow.addColorStop(0.5, "rgba(56, 232, 255, 0.25)");
  glow.addColorStop(1, "rgba(56, 232, 255, 0)");
  bgCtx.fillStyle = glow;
  bgCtx.beginPath();
  bgCtx.arc(pX, pY, 22, 0, Math.PI * 2);
  bgCtx.fill();
  joint(stylus, 5, "#38e8ff");
  bgCtx.restore();
}

function drawBgParticles() {
  bgCtx.save();
  for (const p of bgParticles) {
    p.y -= p.speed;
    if (p.y < -0.02) {
      p.y = 1.02;
      p.x = Math.random();
    }
    bgCtx.fillStyle = `rgba(180, 238, 255, ${p.alpha})`;
    bgCtx.beginPath();
    bgCtx.arc(p.x * bgW, p.y * bgH, p.r, 0, Math.PI * 2);
    bgCtx.fill();
  }
  bgCtx.restore();
}

// ============================================
// Phase 2: Playable Character & Controls
// ============================================
const gameCanvas = document.getElementById("gameCanvas");
const gCtx = gameCanvas.getContext("2d");
const arenaBackdropCanvas = document.createElement("canvas");
const arenaBackdropCtx = arenaBackdropCanvas.getContext("2d");

let gW = 800;
let gH = 500;
let arenaBackdropKey = "";
let arenaGridPattern = null;

const keys = new Set();
const touchVector = { x: 0, y: 0 };
let touchPointerId = null;
let touchPrecisionActive = false;
const player = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  spin: 0,
  thrust: 0,
  animationPhase: 0,
  radius: 16,
  traceOn: true,
};

const anchor = { x: 0, y: 0 };
const stylus = { x: 0, y: 0 };
const playerTrail = [];
const sparks = [];
const pulses = [];
const MAX_PLAYER_TRAIL = 260;
const arenaMotes = Array.from({ length: 64 }, () => ({
  x: Math.random(),
  y: Math.random(),
  radius: 0.7 + Math.random() * 1.5,
  speed: 0.4 + Math.random() * 1.2,
  phase: Math.random() * Math.PI * 2,
}));

function clearKeys() {
  keys.clear();
  touchVector.x = 0;
  touchVector.y = 0;
  touchPointerId = null;
  touchPrecisionActive = false;
  touchStickHandle.style.transform = "translate(-50%, -50%)";
  updateTouchControlLabels();
}

function updateTraceHUD() {
  hudTrace.textContent = player.traceOn ? "ON" : "OFF";
  hudTrace.classList.toggle("off", !player.traceOn);
  updateTouchControlLabels();
}

function updateTouchControlLabels() {
  touchTraceBtn.textContent = `Trace ${player.traceOn ? "ON" : "OFF"}`;
  touchTraceBtn.setAttribute("aria-pressed", String(player.traceOn));
  touchPrecisionBtn.textContent = touchPrecisionActive ? "Precision ON" : "Precision OFF";
  touchPrecisionBtn.setAttribute("aria-pressed", String(touchPrecisionActive));
}

function toggleTrace() {
  player.traceOn = !player.traceOn;
  updateTraceHUD();
  playSfx("trace");
  emitPulse(stylus.x, stylus.y, player.traceOn ? "#38e8ff" : "#98b2cc");
}

function resizeGameCanvas() {
  const rect = gameCanvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const previousWidth = gW;
  const previousHeight = gH;
  const dpr = getCanvasPixelRatio();
  gW = rect.width;
  gH = rect.height;
  gameCanvas.width = gW * dpr;
  gameCanvas.height = gH * dpr;
  gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (gameActive && previousWidth > 0 && previousHeight > 0) {
    const scaleX = gW / previousWidth;
    const scaleY = gH / previousHeight;
    player.x *= scaleX;
    player.y *= scaleY;
    player.vx *= scaleX;
    player.vy *= scaleY;
    if (pointerTarget) {
      pointerTarget.x *= scaleX;
      pointerTarget.y *= scaleY;
    }
    for (const point of playerTrail) {
      point.x *= scaleX;
      point.y *= scaleY;
    }
    for (const spark of sparks) {
      spark.x *= scaleX;
      spark.y *= scaleY;
      spark.vx *= scaleX;
      spark.vy *= scaleY;
    }
    for (const pulse of pulses) {
      pulse.x *= scaleX;
      pulse.y *= scaleY;
      pulse.r *= Math.min(scaleX, scaleY);
      pulse.maxR *= Math.min(scaleX, scaleY);
    }
    for (const text of floatingTexts) {
      text.x *= scaleX;
      text.y *= scaleY;
    }
  }
  anchor.x = gW * 0.14;
  anchor.y = gH * 0.8;
  clampPlayer();
  updateStylus();
}

function resetPlayer() {
  anchor.x = gW * 0.14;
  anchor.y = gH * 0.8;
  player.x = gW * 0.42;
  player.y = gH * 0.56;
  player.vx = 0;
  player.vy = 0;
  player.angle = 0;
  player.spin = 0;
  player.thrust = 0;
  player.animationPhase = 0;
  playerTrail.length = 0;
  sparks.length = 0;
  pulses.length = 0;
  emitPulse(player.x, player.y, "#38e8ff");
  updateStylus();
}

function clampPlayer() {
  const pad = 28;
  player.x = Math.max(pad, Math.min(gW - pad, player.x));
  player.y = Math.max(pad, Math.min(gH - pad, player.y));
}

function emitPulse(x, y, color) {
  pulses.push({ x, y, r: 10, maxR: 64, alpha: 0.9, color });
}

function emitSpark(x, y, vx, vy, color) {
  sparks.push({
    x,
    y,
    vx: -vx * 0.18 + (Math.random() - 0.5) * 40,
    vy: -vy * 0.18 + (Math.random() - 0.5) * 40,
    life: 0.45,
    maxLife: 0.45,
    r: 1.5 + Math.random() * 2,
    gravity: 18 + Math.random() * 28,
    phase: Math.random() * Math.PI * 2,
    color,
  });
}

function updateStylus() {
  const ratio = LEVELS[selectedLevel - 1].ratio;
  const targetX = anchor.x + (player.x - anchor.x) * ratio;
  const targetY = anchor.y + (player.y - anchor.y) * ratio;

  stylus.x = Math.max(18, Math.min(gW - 18, targetX));
  stylus.y = Math.max(18, Math.min(gH - 18, targetY));
}

// Keyboard Input
window.addEventListener("keydown", (e) => {
  const code = e.code;
  if (!settingsModal.hidden) {
    if (code === "Escape") {
      e.preventDefault();
      closeSettings();
    }
    return;
  }

  if (e.target.closest && e.target.closest("button, input, select, textarea, [contenteditable='true']") &&
      (code === "Space" || code === "Enter")) {
    return;
  }

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code) && gameActive) {
    e.preventDefault();
  }

  if (!gameActive) return;

  if (code === "Escape" || (code === "KeyP" && !e.repeat)) {
    if (levelCompleted || gameOver) {
      showStartScreen();
    } else if (isPaused) {
      resumeGame();
    } else {
      pauseGame();
    }
    return;
  }

  if (isPaused) return;

  if (code === "Space" && !e.repeat) {
    toggleTrace();
    return;
  }

  if (code === "KeyR" && !e.repeat) {
    resetPlayer();
    return;
  }

  keys.add(code);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

window.addEventListener("blur", clearKeys);

// Optional smooth pointer drag support
let pointerDown = false;
let pointerTarget = null;

function setPointerTarget(e) {
  const rect = gameCanvas.getBoundingClientRect();
  pointerTarget = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  };
}

function updateTouchStick(e) {
  const rect = touchStick.getBoundingClientRect();
  const handleRect = touchStickHandle.getBoundingClientRect();
  const radius = Math.max(1, (rect.width - handleRect.width) / 2);
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const distance = Math.hypot(dx, dy);
  const scale = distance > radius ? radius / distance : 1;
  const offsetX = dx * scale;
  const offsetY = dy * scale;
  touchVector.x = offsetX / radius;
  touchVector.y = offsetY / radius;
  touchStickHandle.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
}

function releaseTouchStick(e) {
  if (e.pointerId !== touchPointerId) return;
  touchPointerId = null;
  touchVector.x = 0;
  touchVector.y = 0;
  touchStickHandle.style.transform = "translate(-50%, -50%)";
}

touchStick.addEventListener("pointerdown", (e) => {
  if (!gameActive || isPaused || levelCompleted || gameOver) return;
  e.preventDefault();
  touchPointerId = e.pointerId;
  pointerTarget = null;
  touchStick.setPointerCapture(e.pointerId);
  updateTouchStick(e);
});
touchStick.addEventListener("pointermove", (e) => {
  if (e.pointerId === touchPointerId) updateTouchStick(e);
});
touchStick.addEventListener("pointerup", releaseTouchStick);
touchStick.addEventListener("pointercancel", releaseTouchStick);
touchStick.addEventListener("lostpointercapture", releaseTouchStick);
touchTraceBtn.addEventListener("click", () => {
  if (gameActive && !isPaused && !levelCompleted && !gameOver) toggleTrace();
});
touchPrecisionBtn.addEventListener("click", () => {
  if (!gameActive || isPaused || levelCompleted || gameOver) return;
  touchPrecisionActive = !touchPrecisionActive;
  updateTouchControlLabels();
});

gameCanvas.addEventListener("pointerdown", (e) => {
  if (!gameActive) return;
  pointerDown = true;
  gameCanvas.focus();
  setPointerTarget(e);
});

window.addEventListener("pointermove", (e) => {
  if (!pointerDown || !gameActive) return;
  setPointerTarget(e);
});

window.addEventListener("pointerup", () => {
  pointerDown = false;
  pointerTarget = null;
});

function updateGame(dt) {
  const precision = keys.has("ShiftLeft") || keys.has("ShiftRight") || touchPrecisionActive;
  const responsiveScale = Math.min(1.25, Math.max(0.55, Math.min(gW / 800, gH / 500)));
  const accel = (precision ? 900 : 1850) * responsiveScale;
  const maxSpeed = (precision ? 165 : 370) * responsiveScale;

  let ax = 0;
  let ay = 0;

  if (keys.has("ArrowLeft") || keys.has("KeyA")) ax -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) ax += 1;
  if (keys.has("ArrowUp") || keys.has("KeyW")) ay -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) ay += 1;
  ax += touchVector.x;
  ay += touchVector.y;

  // Normalize diagonal input
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    player.vx += (ax / len) * accel * dt;
    player.vy += (ay / len) * accel * dt;
    pointerTarget = null;
  } else if (pointerDown && pointerTarget) {
    const dx = pointerTarget.x - player.x;
    const dy = pointerTarget.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const pull = Math.min(dist * 12, maxSpeed);
      player.vx += (dx / dist) * pull * dt * 8;
      player.vy += (dy / dist) * pull * dt * 8;
    }
  }

  // Smooth damping
  const damping = Math.exp(-8.5 * dt);
  player.vx *= damping;
  player.vy *= damping;

  // Speed cap
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > maxSpeed) {
    player.vx = (player.vx / speed) * maxSpeed;
    player.vy = (player.vy / speed) * maxSpeed;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  clampPlayer();

  // Animate character orientation & spin
  if (speed > 12) {
    const targetAngle = Math.atan2(player.vy, player.vx);
    const angleDelta = Math.atan2(
      Math.sin(targetAngle - player.angle),
      Math.cos(targetAngle - player.angle)
    );
    player.angle += angleDelta * (1 - Math.exp(-16 * dt));
    if (Math.random() < 0.45) {
      emitSpark(player.x, player.y, player.vx, player.vy, precision ? "#f5b942" : "#38e8ff");
    }
  }
  player.thrust = Math.min(1, speed / maxSpeed);
  player.spin = (player.spin + (1.2 + speed * 0.01) * dt) % (Math.PI * 2);
  player.animationPhase += dt * (3.2 + Math.min(speed, maxSpeed) * 0.008);

  updateStylus();

  // Record stylus trail when trace is ON
  if (player.traceOn) {
    const last = playerTrail[playerTrail.length - 1];
    if (!last || Math.hypot(stylus.x - last.x, stylus.y - last.y) > 2.2) {
      playerTrail.push({ x: stylus.x, y: stylus.y });
      if (playerTrail.length > MAX_PLAYER_TRAIL) playerTrail.shift();
    }
  }

  // Phase 3, 4 & 5: Advance mechanical clock, timer, hazards & node activation
  const doneCount = activeNodes.filter((n) => n.activated).length;
  const speedBoost = 1 + doneCount * 0.22;
  mechTime += dt * speedBoost;
  if (outOfOrderCooldown > 0) outOfOrderCooldown -= dt;
  if (invulnTimer > 0) invulnTimer -= dt;
  if (shakeTimer > 0) shakeTimer -= dt;
  if (bossState.hitCooldown > 0) bossState.hitCooldown -= dt;
  if (bossState.active && !bossState.defeated) {
    const finalCore = selectedLevel === 3;
    const cycle = mechTime % (finalCore ? 3.4 : 3.6);
    bossState.exposed = cycle < (finalCore ? 0.82 : 1.2);
    bossState.x = gW * (finalCore ? 0.64 : 0.62);
    bossState.y = gH * 0.48;
    const targetAngle = mechTime * (finalCore ? 2.45 : 1.65);
    bossState.targetX = bossState.x + Math.cos(targetAngle) * 52;
    bossState.targetY = bossState.y + Math.sin(targetAngle) * 52;
    if (bossState.exposed !== bossState.wasExposed) {
      bossState.wasExposed = bossState.exposed;
      updateObjectiveHUD(finalCore
        ? bossState.exposed
          ? `CORE EXPOSED — Strike now! ${bossState.health} hits left.`
          : `CORE SHIELDED — Track its orbit. ${bossState.health} hits left.`
        : bossState.exposed
          ? "CORE OPEN — Strike the moving weak point!"
          : "CORE SEALED — Evade the orbiting saws!");
    }
  }

  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0 && combo > 1) {
      combo = 1;
      updateComboHUD();
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 36 * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  // Update moving platforms & apply mechanical drift interaction
  let onPlatformBoost = false;
  for (const p of activePlatforms) {
    const prevX = p.x;
    const prevY = p.y;
    const a = mechTime * p.speed + p.phase;
    p.x = p.rx * gW + Math.sin(a) * (p.rangeX || 0);
    p.y = p.ry * gH + Math.sin(a) * (p.rangeY || 0);
    p.vx = dt > 0 ? (p.x - prevX) / dt : 0;
    p.vy = dt > 0 ? (p.y - prevY) / dt : 0;

    const halfW = p.w / 2;
    const halfH = p.h / 2;
    const playerOn = Math.abs(player.x - p.x) <= halfW + player.radius * 0.5 && Math.abs(player.y - p.y) <= halfH + player.radius * 0.5;
    const stylusOn = Math.abs(stylus.x - p.x) <= halfW + 8 && Math.abs(stylus.y - p.y) <= halfH + 8;
    p.engaged = playerOn || stylusOn;
    if (playerOn) {
      player.x += p.vx * dt * 0.55;
      player.y += p.vy * dt * 0.55;
      clampPlayer();
    }
    if (p.engaged) onPlatformBoost = true;
  }

  // Update orbiting & patrolling enemy hazards & check collisions
  for (const h of activeHazards) {
    const angle = mechTime * h.speed + h.phase;
    if (h.type === "beam") {
      h.x = h.rx * gW;
      h.y = h.ry * gH;
      h.angle = angle;
      const halfLength = h.length / 2;
      h.x1 = h.x - Math.cos(angle) * halfLength;
      h.y1 = h.y - Math.sin(angle) * halfLength;
      h.x2 = h.x + Math.cos(angle) * halfLength;
      h.y2 = h.y + Math.sin(angle) * halfLength;
    } else if (h.type === "patrol") {
      h.x = h.rx * gW + Math.sin(angle) * (h.rangeX || 120);
      h.y = h.ry * gH + Math.cos(angle) * (h.rangeY || 0);
    } else {
      h.x = h.rx * gW + Math.cos(angle) * h.orbitR;
      h.y = h.ry * gH + Math.sin(angle) * h.orbitR;
    }

    if (!levelCompleted && !gameOver && invulnTimer <= 0) {
      let hitPlayer;
      let hitStylus;
      if (h.type === "beam") {
        const dx = h.x2 - h.x1;
        const dy = h.y2 - h.y1;
        const lengthSquared = dx * dx + dy * dy;
        const distanceToBeam = (point) => {
          const t = Math.max(0, Math.min(1, ((point.x - h.x1) * dx + (point.y - h.y1) * dy) / lengthSquared));
          return Math.hypot(point.x - (h.x1 + t * dx), point.y - (h.y1 + t * dy));
        };
        hitPlayer = distanceToBeam(player) <= player.radius + h.width / 2;
        hitStylus = distanceToBeam(stylus) <= 8 + h.width / 2;
      } else {
        hitPlayer = Math.hypot(player.x - h.x, player.y - h.y) <= player.radius + h.r - 3;
        hitStylus = Math.hypot(stylus.x - h.x, stylus.y - h.y) <= 8 + h.r - 2;
      }
      if (hitPlayer || hitStylus) {
        hull = Math.max(0, hull - 1);
        levelScore = Math.max(0, levelScore - 50);
        combo = 1;
        comboTimer = 0;
        invulnTimer = 1.25;
        shakeTimer = 0.28;
        updateHullHUD();
        updateComboHUD();
        hudScore.textContent = String(levelScore);
        const hx = hitPlayer ? player.x : stylus.x;
        const hy = hitPlayer ? player.y : stylus.y;
        spawnFloatingText(hx, hy - 14, "-50", "#ff526c");
        playSfx("hit");
        emitPulse(hx, hy, "#ff526c");
        arenaWrapper.classList.remove("damage-active");
        void arenaWrapper.offsetWidth;
        arenaWrapper.classList.add("damage-active");
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          emitSpark(hx, hy, -Math.cos(ang) * 280, -Math.sin(ang) * 280, "#ff526c");
        }
        updateHullHUD();
        if (hull <= 0) {
          lives = Math.max(0, lives - 1);
          updateLivesHUD();
          if (lives === 0) {
            triggerGameOver("OUT OF LIVES", "Your hull failed for the last time. Restart the run to try again.");
          } else {
            hull = MAX_HULL;
            updateHullHUD();
            resetPlayer();
            invulnTimer = 2.2;
            spawnFloatingText(hx, hy - 26, `LIFE LOST - ${lives} LEFT`, "#f5b942");
            emitPulse(hx, hy, "#ff526c");
            for (let k = 0; k < 12; k++) {
              const ang = (k / 12) * Math.PI * 2;
              emitSpark(hx, hy, -Math.cos(ang) * 280, -Math.sin(ang) * 280, "#ff526c");
            }
            updateObjectiveHUD(`RESPAWNED — ${lives} ${lives === 1 ? "life" : "lives"} remaining`);
          }
        }
      }
    }
  }

  if (!levelCompleted && !gameOver && bossState.active && !bossState.defeated && bossState.exposed &&
      bossState.hitCooldown <= 0 &&
      Math.hypot(stylus.x - bossState.targetX, stylus.y - bossState.targetY) <= 17) {
    bossState.health = Math.max(0, bossState.health - 1);
    bossState.hitCooldown = 0.65;
    levelScore += 200;
    hudScore.textContent = String(levelScore);
    updateBossHUD();
    spawnFloatingText(bossState.targetX, bossState.targetY - 20, `CORE HIT! ${bossState.health} LEFT`, "#f5b942");
    playSfx("node");
    emitPulse(bossState.targetX, bossState.targetY, "#f5b942");
    if (bossState.health === 0) {
      bossState.defeated = true;
      triggerLevelComplete();
    } else {
      updateObjectiveHUD(`CORE HIT — ${bossState.health} strikes remaining!`);
    }
  }

  // Collect golden bonus reward shards, Level 2 micro-gears & hidden relic
  if (!levelCompleted && !gameOver) {
    for (const b of activeBonuses) {
      if (b.collected) continue;
      const bx = b.rx * gW;
      const by = b.ry * gH;
      const hitStylus = Math.hypot(stylus.x - bx, stylus.y - by) <= b.r + 12;
      const hitPlayer = Math.hypot(player.x - bx, player.y - by) <= b.r + player.radius;
      if (hitStylus || hitPlayer) {
        b.collected = true;
        if (b.kind === "hidden") {
          levelScore += 300;
          timeRemaining += 5;
          lastDisplayedTimerSecond = null;
          updateCountdownHUD(timeRemaining);
          spawnFloatingText(bx, by - 14, "+300 HIDDEN! +5s", "#c6f9ff");
          playSfx("win");
          emitPulse(bx, by, "#c6f9ff");
        } else if (b.kind === "microgear") {
          levelScore += 100;
          spawnFloatingText(bx, by - 12, "+100 GEAR", "#38e8ff");
          playSfx("bonus");
          emitPulse(bx, by, "#38e8ff");
          const gearsLeft = activeBonuses.some((x) => x.kind === "microgear" && !x.collected);
          if (!gearsLeft) {
            levelScore += 400;
            if (hull < MAX_HULL) {
              hull += 1;
              updateHullHUD();
            }
            spawnFloatingText(bx, by - 32, "+400 SPECIAL REWARD!", "#f5b942");
          }
        } else {
          levelScore += 150;
          spawnFloatingText(bx, by - 12, "+150 BONUS", "#f5b942");
          playSfx("bonus");
          emitPulse(bx, by, "#f5b942");
        }
        hudScore.textContent = String(levelScore);
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          emitSpark(bx, by, -Math.cos(ang) * 220, -Math.sin(ang) * 220, "#f5b942");
        }
      }
    }
  }

  if (!levelCompleted && !gameOver && activeNodes.length > 0) {
    levelElapsed += dt;
    timeRemaining = Math.max(0, timeRemaining - dt);
    updateCountdownHUD(timeRemaining);
    const wholeSec = Math.ceil(timeRemaining);
    if (wholeSec <= 5 && wholeSec > 0 && wholeSec !== lastWarnSec) {
      lastWarnSec = wholeSec;
      playSfx("warn");
    }
    if (timeRemaining <= 0) {
      triggerGameOver("TIME EXPIRED", "The mechanism clock ran out! Retry for a faster calibration.");
      return;
    }

    const nextTarget = getNextTargetNode();
    let newlyActivated = false;
    for (const node of activeNodes) {
      if (node.activated) continue;
      const nx = node.rx * gW;
      const ny = node.ry * gH;
      const dist = Math.hypot(stylus.x - nx, stylus.y - ny);
      if (dist <= node.r + 12) {
        // Levels 1 and 3 require the relay nodes in sequence.
        if ((selectedLevel === 1 || selectedLevel === 3) && nextTarget && node.id !== nextTarget.id) {
          if (outOfOrderCooldown <= 0) {
            outOfOrderCooldown = 0.7;
            playSfx("warn");
            emitPulse(nx, ny, "#ff6b6b");
            updateObjectiveHUD(`Lock Node ${nextTarget.id} first!`);
          }
          continue;
        }
        if (selectedLevel === 3 && !player.traceOn) {
          if (outOfOrderCooldown <= 0) {
            outOfOrderCooldown = 0.7;
            updateObjectiveHUD("Trace is OFF — enable it to charge the relay!");
          }
          continue;
        }
        // Levels 2 and 3 require holding the stylus on each relay to charge it.
        if (selectedLevel >= 2) {
          const chargeRate = onPlatformBoost ? 0.35 : 0.65;
          node.charge = Math.min(1, node.charge + dt / chargeRate);
          if (node.charge < 1) continue;
        }
        node.activated = true;
        const earned = 100 * combo;
        levelScore += earned;
        spawnFloatingText(nx, ny - 16, combo > 1 ? `+${earned} x${combo}!` : `+${earned}`, "#38e8ff");
        playSfx("node");
        combo = Math.min(5, combo + 1);
        comboTimer = 6.0;
        updateComboHUD();
        newlyActivated = true;
        emitPulse(nx, ny, "#f5b942");
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          emitSpark(nx, ny, -Math.cos(ang) * 260, -Math.sin(ang) * 260, "#f5b942");
        }
      } else if (selectedLevel >= 2 && node.charge > 0) {
        node.charge = Math.max(0, node.charge - dt * 0.6);
      }
    }
    if (newlyActivated) {
      updateNodesHUD();
      if (activeNodes.every((n) => n.activated)) {
        if (selectedLevel === 2) {
          beginLevelTwoBoss();
        } else if (selectedLevel === 3) {
          beginLevelThreeCore();
        } else {
          triggerLevelComplete();
        }
      }
    }
  }

  // Update sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    const drag = Math.exp(-1.6 * dt);
    s.vx *= drag;
    s.vy = s.vy * drag + s.gravity * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life <= 0) sparks.splice(i, 1);
  }

  // Update pulses
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.r += (p.maxR - p.r) * 7 * dt;
    p.alpha -= 1.8 * dt;
    if (p.alpha <= 0) pulses.splice(i, 1);
  }
}

function drawArenaMechanisms() {
  const info = LEVELS[selectedLevel - 1];

  // Mechanical meshing gears
  for (const gear of info.gears) {
    drawGear(
      gCtx,
      gear.rx * gW,
      gear.ry * gH,
      gear.r,
      gear.teeth,
      mechTime * gear.speed,
      gear.color
    );
  }

  // Rotating harmonic rings & arms
  for (const rotor of info.rotors) {
    const cx = rotor.rx * gW;
    const cy = rotor.ry * gH;
    const angle = mechTime * rotor.speed;

    gCtx.save();
    gCtx.translate(cx, cy);
    gCtx.rotate(angle);
    gCtx.strokeStyle = rotor.color;
    gCtx.lineWidth = 2;
    gCtx.setLineDash([14, 10]);
    gCtx.lineDashOffset = -mechTime * rotor.speed * 9;
    gCtx.shadowColor = rotor.color;
    gCtx.shadowBlur = gameSettings.graphicsQuality === "high" ? 9 : 0;
    gCtx.beginPath();
    gCtx.arc(0, 0, rotor.r, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.setLineDash([]);
    gCtx.lineDashOffset = 0;
    gCtx.shadowBlur = 0;

    // Rotating pointer vane
    gCtx.beginPath();
    gCtx.moveTo(-rotor.r, 0);
    gCtx.lineTo(rotor.r, 0);
    gCtx.strokeStyle = rotor.color;
    gCtx.lineWidth = 1.2;
    gCtx.stroke();

    // Small counterweight nodes
    gCtx.fillStyle = rotor.color;
    gCtx.beginPath();
    gCtx.arc(rotor.r, 0, 4, 0, Math.PI * 2);
    gCtx.arc(-rotor.r, 0, 4, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.restore();
  }

  // Moving mechanical shuttle platforms (Level 2+)
  for (const p of activePlatforms) {
    gCtx.save();
    // Guide rail line
    const cx = p.rx * gW;
    const cy = p.ry * gH;
    gCtx.strokeStyle = "rgba(245, 185, 66, 0.2)";
    gCtx.lineWidth = 2;
    gCtx.setLineDash([6, 6]);
    gCtx.lineDashOffset = -mechTime * p.speed * 10;
    gCtx.beginPath();
    gCtx.moveTo(cx - (p.rangeX || 0), cy - (p.rangeY || 0));
    gCtx.lineTo(cx + (p.rangeX || 0), cy + (p.rangeY || 0));
    gCtx.stroke();
    gCtx.setLineDash([]);
    gCtx.lineDashOffset = 0;

    // Platform body
    gCtx.translate(p.x, p.y);
    const platformGradient = gCtx.createLinearGradient(0, -p.h / 2, 0, p.h / 2);
    platformGradient.addColorStop(0, p.engaged ? "rgba(145, 250, 255, 0.52)" : "rgba(56, 88, 125, 0.82)");
    platformGradient.addColorStop(1, p.engaged ? "rgba(56, 232, 255, 0.18)" : "rgba(10, 25, 45, 0.94)");
    gCtx.fillStyle = platformGradient;
    gCtx.strokeStyle = p.engaged ? "#38e8ff" : "#f5b942";
    gCtx.lineWidth = 2;
    gCtx.shadowColor = p.engaged ? "#38e8ff" : "#f5b942";
    gCtx.shadowBlur = gameSettings.graphicsQuality === "high" ? (p.engaged ? 15 : 7) : 0;
    gCtx.beginPath();
    gCtx.rect(-p.w / 2, -p.h / 2, p.w, p.h);
    gCtx.fill();
    gCtx.stroke();
    gCtx.shadowBlur = 0;

    const scanPhase = ((mechTime * p.speed * 0.55 + p.phase / (Math.PI * 2)) % 1 + 1) % 1;
    const scanX = -p.w / 2 + 5 + scanPhase * (p.w - 10);
    gCtx.fillStyle = p.engaged ? "rgba(255, 255, 255, 0.95)" : "rgba(245, 185, 66, 0.85)";
    gCtx.fillRect(scanX, -p.h / 2 + 3, 2, p.h - 6);

    // End rivets
    gCtx.fillStyle = p.engaged ? "#ffffff" : "#f5b942";
    gCtx.beginPath();
    gCtx.arc(-p.w / 2 + 8, 0, 2.5, 0, Math.PI * 2);
    gCtx.arc(p.w / 2 - 8, 0, 2.5, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.restore();
  }

  // Interactive puzzle nodes (targets for the amplified stylus)
  for (const node of activeNodes) {
    const nx = node.rx * gW;
    const ny = node.ry * gH;
    const pulse = Math.sin(mechTime * 3.2 + node.pulsePhase) * 3;
    const active = node.activated;

    gCtx.save();
    const glow = gCtx.createRadialGradient(nx, ny, 2, nx, ny, node.r + 14);
    glow.addColorStop(0, active ? "rgba(245, 185, 66, 0.55)" : "rgba(56, 232, 255, 0.35)");
    glow.addColorStop(1, "rgba(56, 232, 255, 0)");
    gCtx.fillStyle = glow;
    gCtx.beginPath();
    gCtx.arc(nx, ny, node.r + 14, 0, Math.PI * 2);
    gCtx.fill();

    // Rotating outer lock ring
    gCtx.save();
    gCtx.translate(nx, ny);
    gCtx.rotate(active ? mechTime * 1.2 : -mechTime * 0.9);
    gCtx.strokeStyle = active ? "#f5b942" : "#38e8ff";
    gCtx.lineWidth = 2;
    gCtx.setLineDash([7, 5]);
    gCtx.beginPath();
    gCtx.arc(0, 0, node.r + (active ? 0 : pulse), 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.restore();

    // Level 2 charge progress arc
    if (!active && node.charge > 0) {
      gCtx.strokeStyle = "#f5b942";
      gCtx.lineWidth = 4;
      gCtx.beginPath();
      gCtx.arc(nx, ny, node.r + 6, -Math.PI / 2, -Math.PI / 2 + node.charge * Math.PI * 2);
      gCtx.stroke();
    }

    // Inner core
    gCtx.fillStyle = active ? "rgba(245, 185, 66, 0.9)" : "rgba(8, 24, 42, 0.85)";
    gCtx.strokeStyle = active ? "#ffffff" : "#38e8ff";
    gCtx.lineWidth = 2;
    gCtx.beginPath();
    gCtx.arc(nx, ny, node.r * 0.58, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.stroke();

    // Node number label
    gCtx.fillStyle = active ? "#07111f" : "#edf6ff";
    gCtx.font = "700 12px Segoe UI, sans-serif";
    gCtx.textAlign = "center";
    gCtx.textBaseline = "middle";
    gCtx.fillText(active ? "\u2713" : String(node.id), nx, ny + 0.5);
    gCtx.restore();
  }
  // Rotating laser rails (Level 3)
  for (const h of activeHazards) {
    if (h.type !== "beam") continue;
    gCtx.save();
    gCtx.lineCap = "round";
    gCtx.strokeStyle = "rgba(255, 82, 108, 0.2)";
    gCtx.lineWidth = h.width + 12;
    gCtx.beginPath();
    gCtx.moveTo(h.x1, h.y1);
    gCtx.lineTo(h.x2, h.y2);
    gCtx.stroke();
    gCtx.strokeStyle = "#ff526c";
    gCtx.lineWidth = h.width;
    gCtx.beginPath();
    gCtx.moveTo(h.x1, h.y1);
    gCtx.lineTo(h.x2, h.y2);
    gCtx.stroke();
    for (const [x, y] of [[h.x1, h.y1], [h.x2, h.y2]]) {
      gCtx.fillStyle = "#fff1f4";
      gCtx.beginPath();
      gCtx.arc(x, y, h.width * 0.7, 0, Math.PI * 2);
      gCtx.fill();
    }
    gCtx.restore();
  }

  // Interactive enemy obstacles (orbiting saw drones)
  for (const h of activeHazards) {
    if (h.type === "beam") continue;
    gCtx.save();
    gCtx.translate(h.x, h.y);
    gCtx.rotate(mechTime * 4.5 * Math.sign(h.speed || 1));

    const hGlow = gCtx.createRadialGradient(0, 0, 2, 0, 0, h.r + 12);
    hGlow.addColorStop(0, "rgba(255, 82, 108, 0.72)");
    hGlow.addColorStop(1, "rgba(255, 82, 108, 0)");
    gCtx.fillStyle = hGlow;
    gCtx.beginPath();
    gCtx.arc(0, 0, h.r + 12, 0, Math.PI * 2);
    gCtx.fill();

    // Saw blades
    gCtx.strokeStyle = "#ff526c";
    gCtx.fillStyle = "#2b0b15";
    gCtx.lineWidth = 2;
    gCtx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? h.r + 4 : h.r * 0.62;
      if (i === 0) gCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else gCtx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    gCtx.closePath();
    gCtx.fill();
    gCtx.stroke();

    // Core
    gCtx.fillStyle = "#ffd1d9";
    gCtx.beginPath();
    gCtx.arc(0, 0, 3.5, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.restore();
  }

  if (bossState.active && !bossState.defeated) {
    const pulse = 0.5 + Math.sin(mechTime * 5) * 0.18;
    gCtx.save();
    gCtx.translate(bossState.x, bossState.y);
    gCtx.rotate(-mechTime * 0.72);
    gCtx.strokeStyle = bossState.exposed
      ? `rgba(245, 185, 66, ${pulse + 0.25})`
      : "rgba(255, 82, 108, 0.72)";
    gCtx.lineWidth = 5;
    gCtx.setLineDash([12, 8]);
    gCtx.beginPath();
    gCtx.arc(0, 0, 68, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.setLineDash([]);

    gCtx.strokeStyle = "rgba(255, 82, 108, 0.68)";
    gCtx.lineWidth = 7;
    gCtx.beginPath();
    gCtx.moveTo(-62, 0);
    gCtx.lineTo(62, 0);
    gCtx.stroke();
    gCtx.restore();

    drawGear(gCtx, bossState.x, bossState.y, 31, 12, mechTime * 1.1, "rgba(255, 82, 108, 0.92)");
    gCtx.save();
    const coreColor = bossState.exposed ? "#f5b942" : "#ff526c";
    const coreGlow = gCtx.createRadialGradient(bossState.targetX, bossState.targetY, 2, bossState.targetX, bossState.targetY, 22);
    coreGlow.addColorStop(0, bossState.exposed ? "rgba(255, 245, 214, 0.95)" : "rgba(255, 82, 108, 0.42)");
    coreGlow.addColorStop(1, "rgba(255, 82, 108, 0)");
    gCtx.fillStyle = coreGlow;
    gCtx.beginPath();
    gCtx.arc(bossState.targetX, bossState.targetY, 22, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.fillStyle = coreColor;
    gCtx.strokeStyle = "#fff5d6";
    gCtx.lineWidth = 2;
    gCtx.beginPath();
    gCtx.arc(bossState.targetX, bossState.targetY, 8, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.stroke();
    gCtx.restore();
  }

  // Golden Bonus Reward Shards, Micro-Gears & Hidden Relic
  for (const b of activeBonuses) {
    if (b.collected) continue;
    const bx = b.rx * gW;
    const by = b.ry * gH + Math.sin(mechTime * 3.5 + b.phase) * 4;
    gCtx.save();

    if (b.kind === "hidden") {
      const near = Math.min(Math.hypot(player.x - bx, player.y - by), Math.hypot(stylus.x - bx, stylus.y - by));
      gCtx.globalAlpha = near < 85 ? 0.95 : 0.16;
      gCtx.translate(bx, by);
      gCtx.rotate(-mechTime * 1.8);
      gCtx.strokeStyle = "#c6f9ff";
      gCtx.fillStyle = "rgba(56, 232, 255, 0.28)";
      gCtx.lineWidth = 2;
      gCtx.beginPath();
      gCtx.arc(0, 0, b.r, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.stroke();
      gCtx.restore();
      continue;
    }

    if (b.kind === "microgear") {
      drawGear(gCtx, bx, by, b.r, 8, mechTime * 2.4 + b.phase, "#38e8ff");
      gCtx.restore();
      continue;
    }

    gCtx.translate(bx, by);
    gCtx.rotate(mechTime * 2.2 + b.phase);

    const bGlow = gCtx.createRadialGradient(0, 0, 2, 0, 0, b.r + 12);
    bGlow.addColorStop(0, "rgba(245, 185, 66, 0.7)");
    bGlow.addColorStop(1, "rgba(245, 185, 66, 0)");
    gCtx.fillStyle = bGlow;
    gCtx.beginPath();
    gCtx.arc(0, 0, b.r + 12, 0, Math.PI * 2);
    gCtx.fill();

    gCtx.fillStyle = "#f5b942";
    gCtx.strokeStyle = "#fff5d6";
    gCtx.lineWidth = 1.6;
    gCtx.beginPath();
    gCtx.moveTo(0, -b.r);
    gCtx.lineTo(b.r * 0.75, 0);
    gCtx.lineTo(0, b.r);
    gCtx.lineTo(-b.r * 0.75, 0);
    gCtx.closePath();
    gCtx.fill();
    gCtx.stroke();
    gCtx.restore();
  }

  // Floating Score Popups
  for (const ft of floatingTexts) {
    const a = Math.max(0, ft.life / ft.maxLife);
    gCtx.save();
    gCtx.globalAlpha = a;
    gCtx.fillStyle = ft.color;
    gCtx.font = "800 14px Segoe UI, sans-serif";
    gCtx.textAlign = "center";
    gCtx.fillText(ft.text, ft.x, ft.y);
    gCtx.restore();
  }
}

function ensureArenaBackdrop() {
  const dpr = getCanvasPixelRatio();
  const cacheKey = `${gW}:${gH}:${dpr}:${selectedLevel}`;
  if (cacheKey === arenaBackdropKey) return;

  arenaBackdropCanvas.width = Math.ceil(gW * dpr);
  arenaBackdropCanvas.height = Math.ceil(gH * dpr);
  arenaBackdropCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const theme = ARENA_THEMES[selectedLevel - 1];
  const background = arenaBackdropCtx.createLinearGradient(0, 0, gW, gH);
  background.addColorStop(0, theme.deep);
  background.addColorStop(0.52, theme.mid);
  background.addColorStop(1, theme.deep);
  arenaBackdropCtx.fillStyle = background;
  arenaBackdropCtx.fillRect(0, 0, gW, gH);

  const focusX = gW * (selectedLevel === 1 ? 0.42 : 0.66);
  const focusY = gH * 0.46;
  const bloom = arenaBackdropCtx.createRadialGradient(
    focusX,
    focusY,
    8,
    focusX,
    focusY,
    Math.max(gW, gH) * 0.7
  );
  bloom.addColorStop(0, theme.glow);
  bloom.addColorStop(1, "rgba(4, 10, 20, 0)");
  arenaBackdropCtx.fillStyle = bloom;
  arenaBackdropCtx.fillRect(0, 0, gW, gH);
  arenaGridPattern = createBlueprintGridPattern(gCtx, 40, 0.07);
  arenaBackdropKey = cacheKey;
}

function drawArenaAtmosphere() {
  ensureArenaBackdrop();
  gCtx.drawImage(arenaBackdropCanvas, 0, 0, gW, gH);
  const theme = ARENA_THEMES[selectedLevel - 1];
  const focusX = gW * (selectedLevel === 1 ? 0.42 : 0.66);
  const focusY = gH * 0.46;

  gCtx.save();
  gCtx.translate(focusX, focusY);
  gCtx.rotate(backgroundMotionEnabled() ? mechTime * 0.012 : 0);
  gCtx.strokeStyle = theme.ring;
  gCtx.lineWidth = 1;
  gCtx.setLineDash([3, 13]);
  for (const radius of [Math.min(gW, gH) * 0.22, Math.min(gW, gH) * 0.34]) {
    gCtx.beginPath();
    gCtx.arc(0, 0, radius, 0, Math.PI * 2);
    gCtx.stroke();
  }
  gCtx.setLineDash([]);
  gCtx.restore();

  if (!backgroundMotionEnabled()) return;

  const sweepX = ((mechTime * 42) % (gW + 300)) - 150;
  const sweep = gCtx.createLinearGradient(sweepX - 130, 0, sweepX + 130, 0);
  sweep.addColorStop(0, "rgba(255, 255, 255, 0)");
  sweep.addColorStop(0.5, theme.accent);
  sweep.addColorStop(1, "rgba(255, 255, 255, 0)");
  gCtx.fillStyle = sweep;
  gCtx.fillRect(0, 0, gW, gH);

  const moteCount = gameSettings.graphicsQuality === "low" ? 18 : arenaMotes.length;
  gCtx.save();
  for (let i = 0; i < moteCount; i++) {
    const mote = arenaMotes[i];
    const y = ((mote.y * gH - mechTime * mote.speed * 8) % (gH + 20) + gH + 20) % (gH + 20) - 10;
    const alpha = 0.18 + (Math.sin(mechTime * 1.8 + mote.phase) + 1) * 0.16;
    gCtx.globalAlpha = alpha;
    gCtx.fillStyle = i % 5 === 0 ? "#f5d894" : "#b9f5ff";
    gCtx.beginPath();
    gCtx.arc(mote.x * gW, y, mote.radius, 0, Math.PI * 2);
    gCtx.fill();
  }
  gCtx.restore();
}

function drawGame() {
  gCtx.save();
  if (shakeTimer > 0) {
    const mag = shakeTimer * 18;
    gCtx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  gCtx.clearRect(-20, -20, gW + 40, gH + 40);
  drawArenaAtmosphere();
  if (arenaGridPattern) {
    gCtx.fillStyle = arenaGridPattern;
    gCtx.fillRect(0, 0, gW, gH);
  }
  drawArenaMechanisms();

  // Subtle anchor radius ring
  gCtx.save();
  gCtx.strokeStyle = "rgba(245, 185, 66, 0.14)";
  gCtx.setLineDash([6, 6]);
  gCtx.lineWidth = 1.2;
  gCtx.beginPath();
  gCtx.arc(anchor.x, anchor.y, Math.hypot(player.x - anchor.x, player.y - anchor.y), 0, Math.PI * 2);
  gCtx.stroke();
  gCtx.restore();

  // Stylus trail
  if (playerTrail.length > 1) {
    gCtx.save();
    gCtx.lineCap = "round";
    if (gameSettings.graphicsQuality === "high") {
      gCtx.beginPath();
      gCtx.moveTo(playerTrail[0].x, playerTrail[0].y);
      for (let i = 1; i < playerTrail.length; i++) {
        gCtx.lineTo(playerTrail[i].x, playerTrail[i].y);
      }
      gCtx.strokeStyle = "rgba(56, 232, 255, 0.28)";
      gCtx.lineWidth = 10;
      gCtx.shadowColor = "#38e8ff";
      gCtx.shadowBlur = 14;
      gCtx.stroke();
      gCtx.shadowBlur = 0;
    }
      const trailStart = playerTrail[0];
      const trailEnd = playerTrail[playerTrail.length - 1];
      const trailGradient = gCtx.createLinearGradient(
        trailStart.x,
        trailStart.y,
        trailEnd.x,
        trailEnd.y
      );
      trailGradient.addColorStop(0, "rgba(56, 232, 255, 0.08)");
      trailGradient.addColorStop(1, "rgba(56, 232, 255, 0.78)");
      gCtx.strokeStyle = trailGradient;
      gCtx.lineWidth = 2.8;
      gCtx.beginPath();
      gCtx.moveTo(trailStart.x, trailStart.y);
      for (let i = 1; i < playerTrail.length; i++) {
        gCtx.lineTo(playerTrail[i].x, playerTrail[i].y);
      }
      gCtx.stroke();
    gCtx.restore();
  }

  // Sparks
  gCtx.save();
  gCtx.lineCap = "round";
  for (const s of sparks) {
    const a = Math.max(0, s.life / s.maxLife);
    gCtx.globalAlpha = a * 0.82;
    gCtx.strokeStyle = s.color;
    gCtx.lineWidth = Math.max(1, s.r * a);
    gCtx.shadowColor = s.color;
    gCtx.shadowBlur = gameSettings.graphicsQuality === "high" ? 8 : 0;
    gCtx.beginPath();
    gCtx.moveTo(s.x, s.y);
    gCtx.lineTo(s.x - s.vx * 0.025, s.y - s.vy * 0.025);
    gCtx.stroke();
    gCtx.globalAlpha = a * (0.65 + Math.sin(mechTime * 18 + s.phase) * 0.2);
    gCtx.fillStyle = "#fff8e4";
    gCtx.beginPath();
    gCtx.arc(s.x, s.y, Math.max(0.8, s.r * 0.55), 0, Math.PI * 2);
    gCtx.fill();
  }
  gCtx.restore();

  // Pantograph linkage arms
  const dx = player.x - anchor.x;
  const dy = player.y - anchor.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const offset = Math.min(54, len * 0.22);

  const jointA = { x: (anchor.x + player.x) * 0.5 + nx * offset, y: (anchor.y + player.y) * 0.5 + ny * offset };
  const jointB = { x: (player.x + stylus.x) * 0.5 + nx * offset, y: (player.y + stylus.y) * 0.5 + ny * offset };

  const drawBar = (a, b, color, w) => {
    gCtx.save();
    gCtx.strokeStyle = color;
    gCtx.lineCap = "round";
    gCtx.lineWidth = w + 4;
    gCtx.globalAlpha = 0.28;
    gCtx.shadowColor = color;
    gCtx.shadowBlur = gameSettings.graphicsQuality === "high" ? 12 : 0;
    gCtx.beginPath();
    gCtx.moveTo(a.x, a.y);
    gCtx.lineTo(b.x, b.y);
    gCtx.stroke();
    gCtx.globalAlpha = 1;
    gCtx.shadowBlur = 0;
    gCtx.lineWidth = w;
    gCtx.stroke();
    gCtx.restore();
  };

  drawBar(anchor, jointA, "rgba(245, 185, 66, 0.72)", 6);
  drawBar(jointA, player, "rgba(245, 185, 66, 0.72)", 6);
  drawBar(jointA, jointB, "rgba(56, 232, 255, 0.65)", 5);
  drawBar(jointB, stylus, "rgba(56, 232, 255, 0.75)", 5);
  drawBar(player, jointB, "rgba(245, 185, 66, 0.45)", 3.5);

  // Anchor Pivot Base
  gCtx.save();
  gCtx.fillStyle = "#0b1f36";
  gCtx.strokeStyle = "#f5b942";
  gCtx.lineWidth = 3;
  gCtx.beginPath();
  gCtx.arc(anchor.x, anchor.y, 11, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.stroke();
  gCtx.fillStyle = "#f5b942";
  gCtx.beginPath();
  gCtx.arc(anchor.x, anchor.y, 4, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.restore();

  // Elbow joints
  for (const j of [jointA, jointB]) {
    gCtx.fillStyle = "#0b1f36";
    gCtx.strokeStyle = j === jointA ? "#f5b942" : "#38e8ff";
    gCtx.lineWidth = 2.2;
    gCtx.beginPath();
    gCtx.arc(j.x, j.y, 6, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.stroke();
  }

  // Pulses
  for (const p of pulses) {
    gCtx.save();
    gCtx.strokeStyle = p.color;
    gCtx.globalAlpha = Math.max(0, p.alpha);
    gCtx.lineWidth = 2;
    gCtx.beginPath();
    gCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.globalAlpha *= 0.48;
    gCtx.setLineDash([3, 7]);
    gCtx.lineWidth = 1.2;
    gCtx.beginPath();
    gCtx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.restore();
  }

  // Main Player Character (Kinetic Driver Core)
  const precision = keys.has("ShiftLeft") || keys.has("ShiftRight");
  const coreColor = precision ? "#f5b942" : "#38e8ff";

  gCtx.save();
  if (invulnTimer > 0 && Math.floor(invulnTimer * 12) % 2 === 0) {
    gCtx.globalAlpha = 0.4;
  }
  const idleBob = backgroundMotionEnabled() ? Math.sin(player.animationPhase) * 0.9 : 0;
  const thrust = player.thrust;
  gCtx.translate(player.x, player.y + idleBob);
  gCtx.rotate(player.angle);
  gCtx.scale(1 + thrust * 0.14, 1 - thrust * 0.07);

  if (thrust > 0.04) {
    const flicker = backgroundMotionEnabled() ? 0.86 + Math.sin(player.animationPhase * 8) * 0.14 : 1;
    const plumeLength = (7 + thrust * 18) * flicker;
    const plume = gCtx.createLinearGradient(-player.radius - plumeLength, 0, -player.radius, 0);
    plume.addColorStop(0, "rgba(56, 232, 255, 0)");
    plume.addColorStop(1, precision ? "rgba(245, 185, 66, 0.9)" : "rgba(56, 232, 255, 0.9)");
    gCtx.fillStyle = plume;
    gCtx.fillRect(-player.radius - plumeLength, -1.5 - thrust * 2, plumeLength, 3 + thrust * 4);
  }

  // Outer glow
  const pGlow = gCtx.createRadialGradient(0, 0, 4, 0, 0, 32 + thrust * 5);
  pGlow.addColorStop(0, precision ? "rgba(245, 185, 66, 0.48)" : "rgba(56, 232, 255, 0.48)");
  pGlow.addColorStop(1, "rgba(56, 232, 255, 0)");
  gCtx.fillStyle = pGlow;
  gCtx.beginPath();
  gCtx.arc(0, 0, 32, 0, Math.PI * 2);
  gCtx.fill();

  // Rotating ring segments
  gCtx.save();
  gCtx.rotate(player.spin);
  gCtx.strokeStyle = coreColor;
  gCtx.lineWidth = 2.4;
  gCtx.beginPath();
  gCtx.arc(0, 0, player.radius + 4, 0.2, Math.PI * 0.85);
  gCtx.stroke();
  gCtx.beginPath();
  gCtx.arc(0, 0, player.radius + 4, Math.PI + 0.2, Math.PI * 1.85);
  gCtx.stroke();
  gCtx.restore();

  // Chassis body
  gCtx.fillStyle = "#081728";
  gCtx.strokeStyle = coreColor;
  gCtx.lineWidth = 2.5;
  gCtx.shadowColor = coreColor;
  gCtx.shadowBlur = gameSettings.graphicsQuality === "high" ? 14 : 0;
  gCtx.beginPath();
  gCtx.arc(0, 0, player.radius, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.stroke();
  gCtx.shadowBlur = 0;

  // Direction indicator chevron
  gCtx.fillStyle = "#ffffff";
  gCtx.beginPath();
  gCtx.moveTo(9, 0);
  gCtx.lineTo(-4, -5);
  gCtx.lineTo(-2, 0);
  gCtx.lineTo(-4, 5);
  gCtx.closePath();
  gCtx.fill();
  gCtx.restore();

  // Amplified Stylus Tip
  gCtx.save();
  const sGlow = gCtx.createRadialGradient(stylus.x, stylus.y, 2, stylus.x, stylus.y, 24);
  sGlow.addColorStop(0, player.traceOn ? "rgba(56, 232, 255, 0.95)" : "rgba(152, 178, 204, 0.5)");
  sGlow.addColorStop(1, "rgba(56, 232, 255, 0)");
  gCtx.fillStyle = sGlow;
  gCtx.beginPath();
  gCtx.arc(stylus.x, stylus.y, 24, 0, Math.PI * 2);
  gCtx.fill();

  gCtx.fillStyle = player.traceOn ? "#ffffff" : "#98b2cc";
  gCtx.strokeStyle = player.traceOn ? "#38e8ff" : "#5e768f";
  gCtx.lineWidth = 2;
  gCtx.beginPath();
  gCtx.arc(stylus.x, stylus.y, 6, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.stroke();
  gCtx.restore();
  gCtx.restore();
}

// ============================================
// Main Loop
// ============================================
window.addEventListener("resize", () => {
  if (resizeFrameId !== null) cancelAnimationFrame(resizeFrameId);
  resizeFrameId = requestAnimationFrame(() => {
    resizeFrameId = null;
    resizeBgCanvas();
    if (gameActive) resizeGameCanvas();
    scheduleAnimationFrame(true);
  });
});

resizeBgCanvas();

function scheduleAnimationFrame(resetClock = false) {
  if (animationFrameId !== null) return;
  if (resetClock) lastTime = performance.now();
  animationFrameId = requestAnimationFrame(animate);
}

function animate(now) {
  animationFrameId = null;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const animateBackground = !gameActive && backgroundMotionEnabled();
  if (animateBackground || backgroundCanvasDirty) {
    bgCtx.clearRect(0, 0, bgW, bgH);
    if (bgGridPattern) {
      bgCtx.fillStyle = bgGridPattern;
      bgCtx.fillRect(0, 0, bgW, bgH);
    } else {
      drawBlueprintGrid(bgCtx, bgW, bgH, 48, 0.06);
    }
    if (animateBackground) {
      drawGear(bgCtx, bgW * 0.14, bgH * 0.22, 62, 16, bgTime * 0.18, "rgba(56, 232, 255, 0.14)");
      drawGear(bgCtx, bgW * 0.87, bgH * 0.78, 86, 20, -bgTime * 0.13, "rgba(245, 185, 66, 0.14)");
      drawGear(bgCtx, bgW * 0.84, bgH * 0.2, 42, 12, bgTime * 0.26, "rgba(56, 232, 255, 0.1)");
      if (gameSettings.graphicsQuality === "high") drawBgParticles();
      drawBgPantograph();
      bgTime += 0.014;
    }
    backgroundCanvasDirty = false;
  }

  if (gameActive && !isPaused && !levelCompleted && !gameOver) {
    updateGame(dt);
    drawGame();
  }

  if (
    backgroundCanvasDirty ||
    (gameActive && !isPaused && !levelCompleted && !gameOver) ||
    (!gameActive && backgroundMotionEnabled())
  ) {
    scheduleAnimationFrame();
  }
}

scheduleAnimationFrame();
