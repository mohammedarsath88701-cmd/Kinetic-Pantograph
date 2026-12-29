(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;
  const H = canvas.height;

  // HUD elements
  const hudLevel = document.getElementById("hud-level");
  const hudProgress = document.getElementById("hud-progress");
  const hudScore = document.getElementById("hud-score");
  const hudTime = document.getElementById("hud-time");
  const hudLives = document.getElementById("hud-lives");
  const progressFill = document.getElementById("progress-fill");
  const hintBar = document.getElementById("hint-bar");

  // Overlays
  const overlayStart = document.getElementById("overlay-start");
  const overlayLevelComplete = document.getElementById("overlay-level-complete");
  const overlayPhaseComplete = document.getElementById("overlay-phase-complete");
  const overlayFail = document.getElementById("overlay-fail");

  // Buttons
  const btnStart = document.getElementById("btn-start");
  const btnNext = document.getElementById("btn-next");
  const btnReplay = document.getElementById("btn-replay");
  const btnRetry = document.getElementById("btn-retry");
  const btnReset = document.getElementById("btn-reset");
  const btnSound = document.getElementById("btn-sound");
  const overlaySettings = document.getElementById("overlay-settings");
  const btnSettings = document.getElementById("btn-settings");
  const btnExit = document.getElementById("btn-exit");
  const btnSettingsClose = document.getElementById("btn-settings-close");
  const btnSettingsAudio = document.getElementById("btn-settings-audio");
  const btnSettingsResetProgress = document.getElementById("btn-settings-reset-progress");
  const btnPause = document.getElementById("btn-pause");
  const overlayPause = document.getElementById("overlay-pause");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseMenu = document.getElementById("btn-pause-menu");
  const btnSettingsMusic = document.getElementById("btn-settings-music");
  const btnSettingsSfx = document.getElementById("btn-settings-sfx");

  // Phase 21: Saved player audio settings (separate Music & SFX)
  let sfxEnabled = true;
  let musicEnabled = true;
  try {
    const savedSettings = JSON.parse(localStorage.getItem("kp_settings") || "{}");
    if (typeof savedSettings.sfx === "boolean") sfxEnabled = savedSettings.sfx;
    if (typeof savedSettings.music === "boolean") musicEnabled = savedSettings.music;
  } catch (_) {}

  function saveSettings() {
    try {
      localStorage.setItem("kp_settings", JSON.stringify({ sfx: sfxEnabled, music: musicEnabled }));
    } catch (_) {}
  }

  function syncAudioUI() {
    if (btnSound) btnSound.textContent = (sfxEnabled || musicEnabled) ? "Audio: On" : "Audio: Off";
    if (btnSettingsMusic) btnSettingsMusic.textContent = musicEnabled ? "Music: On" : "Music: Off";
    if (btnSettingsSfx) btnSettingsSfx.textContent = sfxEnabled ? "SFX: On" : "SFX: Off";
  }
  syncAudioUI();

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      isDragging = false;
      overlayPause.classList.remove("hidden");
      if (btnPause) btnPause.textContent = "Resume";
    } else if (state === "paused") {
      state = "playing";
      overlayPause.classList.add("hidden");
      if (btnPause) btnPause.textContent = "Pause";
    }
  }

  if (btnPause) btnPause.addEventListener("click", togglePause);
  if (btnResume) btnResume.addEventListener("click", togglePause);
  if (btnPauseRestart) {
    btnPauseRestart.addEventListener("click", () => {
      overlayPause.classList.add("hidden");
      if (btnPause) btnPause.textContent = "Pause";
      loadLevel(levelIndex, true);
      state = "playing";
    });
  }
  if (btnPauseMenu) {
    btnPauseMenu.addEventListener("click", () => {
      overlayPause.classList.add("hidden");
      if (btnPause) btnPause.textContent = "Pause";
      stopBGM();
      state = "start";
      showOverlay(overlayStart);
    });
  }
  if (btnSettingsMusic) {
    btnSettingsMusic.addEventListener("click", () => {
      musicEnabled = !musicEnabled;
      soundEnabled = sfxEnabled || musicEnabled;
      if (musicEnabled) startBGM();
      else stopBGM();
      saveSettings();
      syncAudioUI();
    });
  }
  if (btnSettingsSfx) {
    btnSettingsSfx.addEventListener("click", () => {
      sfxEnabled = !sfxEnabled;
      soundEnabled = sfxEnabled || musicEnabled;
      saveSettings();
      syncAudioUI();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyP" || e.code === "Escape") {
      if (state === "playing" || state === "paused") togglePause();
    }
  });

  // Audio synth (no external files)
  let audioCtx = null;
  let soundEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;
  let moveSoundTimer = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, duration = 0.09, type = "sine", volume = 0.08) {
    if (!soundEnabled) return;
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctxAudio.currentTime);
    gain.gain.setValueAtTime(volume, ctxAudio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start();
    osc.stop(ctxAudio.currentTime + duration);
  }

  // Phase 9: Shimmering dual-note coin collection sound
  function playCoinSound(combo = 0) {
    if (!soundEnabled) return;
    const base = 880 + (combo % 6) * 55;
    playTone(base, 0.08, "sine", 0.075);
    setTimeout(() => playTone(base * 1.498, 0.12, "triangle", 0.07), 55);
  }

  // Phase 9: Subtle kinetic player movement pulse sound
  function playMoveSound(speedRatio) {
    if (!soundEnabled) return;
    const freq = 105 + speedRatio * 95;
    playTone(freq, 0.06, "triangle", 0.025 + speedRatio * 0.02);
  }

  // Phase 9: Upbeat looping Web Audio background music
  const BGM_BASS = [110, 110, 130.81, 146.83, 110, 110, 98, 123.47];
  const BGM_LEAD = [329.63, 392, 440, 523.25, 440, 392, 329.63, 293.66];

  function startBGM() {
    if (!soundEnabled || bgmTimer) return;
    ensureAudio();
    bgmTimer = setInterval(() => {
      if (!soundEnabled || state !== "playing") return;
      const bass = BGM_BASS[bgmStep % BGM_BASS.length];
      const lead = BGM_LEAD[bgmStep % BGM_LEAD.length];
      playTone(bass, 0.18, "sawtooth", 0.02);
      if (bgmStep % 2 === 0) {
        playTone(lead, 0.14, "sine", 0.022);
      } else {
        playTone(lead * 1.25, 0.09, "triangle", 0.014);
      }
      bgmStep += 1;
    }, 240);
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  // Phase 1: 3 Levels
  // The pantograph pivot sits at anchor (ax, ay).
  // Pen tip P = A + scale * (H - A) where H is the player's control handle.
  const LEVELS = [
    {
      name: "Calibration Wave",
      hint: "Level 1: Smoothly trace the glowing S-wave checkpoints with the scaled pen nib.",
      anchor: { x: 110, y: 310 },
      scale: 1.75,
      hitRadius: 28,
      checkpoints: [
        { x: 420, y: 360 },
        { x: 500, y: 270 },
        { x: 590, y: 220 },
        { x: 685, y: 255 },
        { x: 765, y: 345 },
        { x: 855, y: 390 },
        { x: 945, y: 315 },
        { x: 985, y: 230 }
      ],
      hazards: [],
      barriers: [
        { x: 640, y: 270, w: 68, h: 18, ampX: 0, ampY: 58, speed: 1.9, phase: 0 }
      ]
    },
    {
      name: "Wind Chicane Pro",
      hint: "Level 2 (Hard): Narrow chicane! Time your jumps & dashes past 4 moving barriers and oscillating bumpers.",
      anchor: { x: 100, y: 320 },
      scale: 1.92,
      hitRadius: 23,
      checkpoints: [
        { x: 425, y: 490 },
        { x: 485, y: 350 },
        { x: 540, y: 170 },
        { x: 645, y: 135 },
        { x: 700, y: 305 },
        { x: 765, y: 445 },
        { x: 830, y: 175 },
        { x: 925, y: 215 },
        { x: 960, y: 390 },
        { x: 865, y: 500 },
        { x: 720, y: 485 }
      ],
      hazards: [
        { x: 595, y: 265, r: 28, ampY: 28, speed: 2.2, phase: 0 },
        { x: 835, y: 330, r: 28, ampY: 42, speed: 2.6, phase: 0.7 },
        { x: 640, y: 435, r: 26, ampY: 22, speed: 2.0, phase: 1.3 }
      ],
      barriers: [
        { x: 515, y: 255, w: 76, h: 18, ampX: 50, ampY: 0, speed: 2.7, phase: 0.2 },
        { x: 735, y: 245, w: 74, h: 18, ampX: 0, ampY: 56, speed: 3.0, phase: 1.1 },
        { x: 800, y: 355, w: 70, h: 18, ampX: 46, ampY: 0, speed: 3.1, phase: 2.4 },
        { x: 905, y: 445, w: 72, h: 18, ampX: 44, ampY: 0, speed: 3.2, phase: 1.8 }
      ]
    },
    {
      name: "Apex Storm Circuit",
      hint: "Level 3 (Extreme): 5 oscillating bumpers & 6 fast moving barriers! Watch the shockwave hits.",
      anchor: { x: 95, y: 310 },
      scale: 2.0,
      hitRadius: 21,
      checkpoints: [
        { x: 430, y: 310 },
        { x: 490, y: 165 },
        { x: 610, y: 115 },
        { x: 740, y: 170 },
        { x: 865, y: 120 },
        { x: 965, y: 235 },
        { x: 935, y: 405 },
        { x: 825, y: 505 },
        { x: 690, y: 455 },
        { x: 560, y: 505 },
        { x: 545, y: 345 },
        { x: 725, y: 315 }
      ],
      hazards: [
        { x: 560, y: 220, r: 26, ampY: 32, speed: 2.7, phase: 0 },
        { x: 795, y: 230, r: 27, ampY: 40, speed: 3.0, phase: 0.9 },
        { x: 850, y: 380, r: 28, ampY: 36, speed: 2.8, phase: 1.7 },
        { x: 635, y: 405, r: 26, ampY: 34, speed: 2.6, phase: 2.5 },
        { x: 725, y: 245, r: 22, ampY: 26, speed: 3.3, phase: 1.1 }
      ],
      barriers: [
        { x: 510, y: 240, w: 68, h: 18, ampX: 48, ampY: 0, speed: 3.1, phase: 0 },
        { x: 700, y: 195, w: 20, h: 72, ampX: 0, ampY: 50, speed: 3.3, phase: 1.2 },
        { x: 925, y: 320, w: 72, h: 18, ampX: 46, ampY: 0, speed: 3.4, phase: 0.6 },
        { x: 690, y: 485, w: 76, h: 18, ampX: 54, ampY: 0, speed: 3.5, phase: 2.1 },
        { x: 830, y: 165, w: 64, h: 16, ampX: 42, ampY: 0, speed: 3.6, phase: 0.4 },
        { x: 605, y: 325, w: 18, h: 66, ampX: 0, ampY: 44, speed: 3.4, phase: 1.8 }
      ]
    }
  ];

  // Game state
  let state = "start"; // start | playing | levelComplete | phaseComplete | fail
  let levelIndex = 0;
  let score = 0;
  let levelScore = 0;
  let totalTime = 0;
  let levelTime = 0;
  let lives = 3;
  let nextCheckpoint = 0;
  let invulnTimer = 0;
  let shakeTime = 0;
  let clock = 0;

  let handle = { x: 300, y: 320 };
  let pen = { x: 420, y: 320 };
  // Phase 4: Smoothly animated movable pantograph visual state
  let visAnchorY = 310;
  let visHandle = { x: 300, y: 320 };
  let visPen = { x: 420, y: 320 };
  let isDragging = false;
  let trail = [];
  let particles = [];
  // Phase 7: Collectible items & floating score popups
  let activeItems = [];
  let popups = [];
  let itemsCollected = 0;
  // Phase 8: Collectible coins along the track with collection animations
  let activeCoins = [];
  let coinsCollected = 0;
  // Phase 13: Special Level 2 bonus collectibles & bonus points
  let activeBonus = [];
  let bonusPoints = 0;
  // Phase 17: Special Level 3 power-ups (speed boost & temporary shield)
  let activePowerUps = [];
  let speedBoostTimer = 0;
  let shieldTimer = 0;
  // Phase 18: Hidden secret collectibles in Level 3 with clues & reward animations
  let activeSecrets = [];
  let secretsFound = 0;

  // Phase 3: Controllable player racer state
  const keys = Object.create(null);
  const player = {
    x: 420,
    y: 360,
    vx: 0,
    vy: 0,
    z: 0,
    vz: 0,
    runCycle: 0,
    squash: 1,
    angle: 0,
    radius: 17,
    accel: 980,
    maxSpeed: 325,
    friction: 0.87
  };
  let dustTimer = 0;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function computePen(hx, hy, level) {
    const { anchor, scale } = level;
    return {
      x: anchor.x + (hx - anchor.x) * scale,
      y: anchor.y + (hy - anchor.y) * scale
    };
  }

  function computeHandleFromPen(px, py, level) {
    const { anchor, scale } = level;
    return {
      x: anchor.x + (px - anchor.x) / scale,
      y: anchor.y + (py - anchor.y) / scale
    };
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7,
        color,
        r: 2 + Math.random() * 3
      });
    }
  }

  function loadLevel(idx, keepScore = true) {
    levelIndex = idx;
    const level = LEVELS[levelIndex];
    nextCheckpoint = 0;
    levelTime = 0;
    levelScore = 0;
    lives = 3;
    invulnTimer = 0;
    shakeTime = 0;
    trail = [];
    particles = [];
    popups = [];
    itemsCollected = 0;
    // Generate glowing collectible energy gears & spinning coins along the track
    activeItems = [];
    activeCoins = [];
    coinsCollected = 0;
    for (let i = 0; i < level.checkpoints.length - 1; i++) {
      const a = level.checkpoints[i];
      const b = level.checkpoints[i + 1];
      activeItems.push({
        x: (a.x + b.x) * 0.5,
        y: (a.y + b.y) * 0.5,
        collected: false,
        value: 50,
        phase: i * 0.9
      });
      // Phase 13: Special bonus collectibles (placed in Level 2 reward spots)
      activeBonus = [];
      bonusPoints = 0;
      if (levelIndex === 1) {
        activeBonus.push(
          { x: 645, y: 205, collected: false, anim: 0, value: 200, phase: 0.2 },
          { x: 765, y: 375, collected: false, anim: 0, value: 200, phase: 1.4 },
          { x: 925, y: 295, collected: false, anim: 0, value: 200, phase: 2.6 }
        );
      }
      // Phase 17: Special power-ups on Level 3 (Apex Storm Circuit)
      activePowerUps = [];
      speedBoostTimer = 0;
      shieldTimer = 0;
      if (levelIndex === 2) {
        activePowerUps.push(
          { x: 610, y: 165, type: "speed", collected: false, phase: 0 },
          { x: 865, y: 205, type: "shield", collected: false, phase: 1.2 },
          { x: 690, y: 400, type: "speed", collected: false, phase: 2.1 },
          { x: 545, y: 290, type: "shield", collected: false, phase: 3.0 }
        );
      }
      // Phase 18: Hidden secret collectibles with visual clues on Level 3
      activeSecrets = [];
      secretsFound = 0;
      if (levelIndex === 2) {
        activeSecrets.push(
          { x: 465, y: 115, found: false, anim: 0, value: 350, clue: "NW Peak", phase: 0.3 },
          { x: 995, y: 135, found: false, anim: 0, value: 350, clue: "NE Ridge", phase: 1.5 },
          { x: 995, y: 515, found: false, anim: 0, value: 350, clue: "SE Cliff", phase: 2.7 }
        );
      }
      [0.25, 0.75].forEach((t, j) => {
        activeCoins.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          collected: false,
          anim: 0,
          value: 25,
          phase: i * 1.1 + j * 0.65
        });
      });
    }
    if (!keepScore) {
      score = 0;
      totalTime = 0;
    }

    // Place handle & player so the racer starts clearly near the first checkpoint
    const first = level.checkpoints[0];
    const startHandle = computeHandleFromPen(first.x - 55, first.y, level);
    handle.x = clamp(startHandle.x, 150, 560);
    handle.y = clamp(startHandle.y, 120, H - 120);
    pen = computePen(handle.x, handle.y, level);
    player.x = pen.x;
    player.y = pen.y;
    player.vx = 0;
    player.vy = 0;
    player.angle = 0;

    hintBar.textContent = level.hint;
    // Phase 5: Moving barrier obstacle collision detection (circle vs AABB; jump over when airborne)
    const barriers = level.barriers || [];
    if (player.z <= 14) for (const b of barriers) {
      const bx = b.x + Math.sin(clock * b.speed + b.phase) * (b.ampX || 0);
      const by = b.y + Math.sin(clock * b.speed + b.phase) * (b.ampY || 0);
      const halfW = b.w * 0.5;
      const halfH = b.h * 0.5;
      const closestX = clamp(player.x, bx - halfW, bx + halfW);
      const closestY = clamp(player.y, by - halfH, by + halfH);
      const dx = player.x - closestX;
      const dy = player.y - closestY;
      const d = Math.hypot(dx, dy);

      if (d < player.radius) {
        const nx = d > 0.001 ? dx / d : 0;
        const ny = d > 0.001 ? dy / d : -1;
        player.x = closestX + nx * player.radius;
        player.y = closestY + ny * player.radius;
        pen.x = player.x;
        pen.y = player.y;
        player.vx = nx * 260;
        player.vy = ny * 260;

        if (invulnTimer <= 0 && shieldTimer <= 0) {
          lives -= 1;
          invulnTimer = 1.05;
          shakeTime = 0.32;
          spawnParticles(closestX, closestY, "#ffb838", 20);
          playTone(150, 0.2, "sawtooth", 0.11);

          if (lives <= 0) {
            state = "fail";
            isDragging = false;
            showOverlay(overlayFail);
          }
          break;
        }
      }
    }

    updateHUD();
  }

  function showOverlay(target) {
    [overlayStart, overlayLevelComplete, overlayPhaseComplete, overlayFail].forEach((el) =>
      el.classList.add("hidden")
    );
    if (target) target.classList.remove("hidden");
  }

  function updateHUD() {
    const level = LEVELS[levelIndex];
    const pct = Math.round((nextCheckpoint / level.checkpoints.length) * 100);
    hudLevel.textContent = `${levelIndex + 1} / ${LEVELS.length}`;
    hudProgress.textContent = `${pct}%`;
    hudScore.textContent = Math.round(score + levelScore);
    hudTime.textContent = `${levelTime.toFixed(1)}s`;
    hudLives.textContent = "●".repeat(lives) + "○".repeat(Math.max(0, 3 - lives));
    hudLives.style.color = lives === 1 ? "#ff5468" : lives === 2 ? "#f5b942" : "#3ee39b";
    progressFill.style.width = `${pct}%`;
  }

  function getPointerPos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY
    };
  }

  function moveHandleTo(px, py) {
    const level = LEVELS[levelIndex];
    // Constrain handle inside the left mechanical control zone
    handle.x = clamp(px, level.anchor.x + 40, W - 260);
    handle.y = clamp(py, 70, H - 70);
    pen = computePen(handle.x, handle.y, level);

    // Keep pen within visible canvas area softly
    pen.x = clamp(pen.x, 40, W - 30);
    pen.y = clamp(pen.y, 35, H - 35);

    // Sync controllable player with the pen tip when dragging
    const dx = pen.x - player.x;
    const dy = pen.y - player.y;
    if (Math.hypot(dx, dy) > 1.5) {
      player.angle = Math.atan2(dy, dx);
    }
    player.x = pen.x;
    player.y = pen.y;
    player.vx = dx * 8;
    player.vy = dy * 8;

    // Push to ink trail
    const last = trail[trail.length - 1];
    if (!last || dist(last.x, last.y, pen.x, pen.y) > 4) {
      trail.push({ x: pen.x, y: pen.y });
      if (trail.length > 260) trail.shift();
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "playing") return;
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    moveHandleTo(pos.x, pos.y);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (state !== "playing" || !isDragging) return;
    const pos = getPointerPos(e);
    moveHandleTo(pos.x, pos.y);
  });

  canvas.addEventListener("pointerup", () => {
    isDragging = false;
  });

  canvas.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  // Keyboard controls (WASD / Arrow keys + Space to Jump) for smooth player movement
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === "Space" && state === "playing" && player.z <= 0.1) {
      player.vz = 330;
      player.squash = 1.24;
      spawnParticles(player.x, player.y + 8, "#38d6ff", 10);
      playTone(340, 0.11, "triangle", 0.08);
    }
    keys[e.code] = true;
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Mobile touch controls (D-pad + Jump button)
  document.querySelectorAll(".touch-btn[data-key]").forEach((btn) => {
    const code = btn.dataset.key;
    const press = (e) => {
      e.preventDefault();
      keys[code] = true;
      btn.classList.add("pressed");
    };
    const release = (e) => {
      e.preventDefault();
      keys[code] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  });

  const btnTouchJump = document.getElementById("btn-touch-jump");
  if (btnTouchJump) {
    btnTouchJump.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btnTouchJump.classList.add("pressed");
      if (state === "playing" && player.z <= 0.1) {
        player.vz = 330;
        player.squash = 1.24;
        spawnParticles(player.x, player.y + 8, "#38d6ff", 10);
        playTone(340, 0.11, "triangle", 0.08);
      }
    });
    const releaseJump = () => btnTouchJump.classList.remove("pressed");
    btnTouchJump.addEventListener("pointerup", releaseJump);
    btnTouchJump.addEventListener("pointerleave", releaseJump);
    btnTouchJump.addEventListener("pointercancel", releaseJump);
  }

  // Phase 11: Level unlocking state (Level 2 unlocks after completing Level 1)
  let unlockedLevel = 0;
  let selectedStartLevel = 0;
  try {
    const saved = parseInt(localStorage.getItem("kp_unlocked_level") || "0", 10);
    if (!Number.isNaN(saved)) unlockedLevel = clamp(saved, 0, LEVELS.length - 1);
  } catch (_) { }

  function refreshLevelSelectUI() {
    document.querySelectorAll(".lvl-pill").forEach((btn) => {
      const idx = parseInt(btn.dataset.level, 10);
      const locked = idx > unlockedLevel;
      btn.disabled = locked;
      btn.classList.toggle("locked", locked);
      btn.classList.toggle("active", idx === selectedStartLevel);
      btn.textContent = locked ? `🔒 Level ${idx + 1}` : `Level ${idx + 1}`;
    });
  }

  document.querySelectorAll(".lvl-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.level, 10);
      if (idx > unlockedLevel) return;
      selectedStartLevel = idx;
      refreshLevelSelectUI();
      loadLevel(idx, false);
    });
  });

  // Buttons
  btnStart.addEventListener("click", () => {
    loadLevel(selectedStartLevel, false);
    state = "playing";
    showOverlay(null);
    playTone(520, 0.12, "triangle", 0.08);
    startBGM();
  });

  btnNext.addEventListener("click", () => {
    loadLevel(levelIndex + 1, true);
    state = "playing";
    showOverlay(null);
    playTone(560, 0.12, "triangle", 0.08);
  });

  btnReplay.addEventListener("click", () => {
    loadLevel(0, false);
    state = "playing";
    showOverlay(null);
    playTone(520, 0.12, "triangle", 0.08);
  });

  btnRetry.addEventListener("click", () => {
    loadLevel(levelIndex, true);
    state = "playing";
    showOverlay(null);
    playTone(440, 0.1, "triangle", 0.08);
  });

  btnReset.addEventListener("click", () => {
    if (state === "start") return;
    loadLevel(levelIndex, true);
    state = "playing";
    showOverlay(null);
    playTone(400, 0.08, "sine", 0.06);
  });

  btnSound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    const label = soundEnabled ? "Audio: On" : "Audio: Off";
    btnSound.textContent = label;
    if (btnSettingsAudio) btnSettingsAudio.textContent = label;
    if (soundEnabled) startBGM();
    else stopBGM();
  });

  if (btnSettings) {
    btnSettings.addEventListener("click", () => {
      if (btnSettingsAudio) btnSettingsAudio.textContent = soundEnabled ? "Audio: On" : "Audio: Off";
      overlayStart.classList.add("hidden");
      overlaySettings.classList.remove("hidden");
    });
  }
  if (btnSettingsClose) {
    btnSettingsClose.addEventListener("click", () => {
      overlaySettings.classList.add("hidden");
      overlayStart.classList.remove("hidden");
    });
  }
  if (btnSettingsAudio) {
    btnSettingsAudio.addEventListener("click", () => btnSound.click());
  }
  if (btnSettingsResetProgress) {
    btnSettingsResetProgress.addEventListener("click", () => {
      unlockedLevel = 0;
      selectedStartLevel = 0;
      try {
        localStorage.removeItem("kp_unlocked_level");
      } catch (_) {}
      refreshLevelSelectUI();
      loadLevel(0, false);
      btnSettingsResetProgress.textContent = "Progress Reset ✓";
      setTimeout(() => (btnSettingsResetProgress.textContent = "Reset Progress"), 1400);
    });
  }
  if (btnExit) {
    btnExit.addEventListener("click", () => {
      stopBGM();
      state = "start";
      hintBar.textContent = "Thanks for playing Kinetic Pantograph! Click Play whenever you're ready.";
      try { window.close(); } catch (_) {}
    });
  }

  // Update simulation
  function update(dt) {
    clock += dt;

    // Phase 4: Smoothly interpolate movable pantograph carriage & arm joints
    const curLevel = LEVELS[levelIndex];
    const targetAnchorY = clamp(curLevel.anchor.y + (handle.y - curLevel.anchor.y) * 0.22, 165, H - 165);
    const lerpRate = Math.min(1, dt * 14);
    visAnchorY += (targetAnchorY - visAnchorY) * Math.min(1, dt * 6);
    visHandle.x += (handle.x - visHandle.x) * lerpRate;
    visHandle.y += (handle.y - visHandle.y) * lerpRate;
    visPen.x += (pen.x - visPen.x) * lerpRate;
    visPen.y += (pen.y - visPen.y) * lerpRate;

    // Update particles always
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating score popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 44 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);

    if (state !== "playing") return;

    levelTime += dt;
    const level = LEVELS[levelIndex];

    // Phase 3: Smooth keyboard driving controls (WASD / Arrow Keys)
    if (!isDragging) {
      let ix = 0;
      let iy = 0;
      if (keys.ArrowLeft || keys.KeyA) ix -= 1;
      if (keys.ArrowRight || keys.KeyD) ix += 1;
      if (keys.ArrowUp || keys.KeyW) iy -= 1;
      if (keys.ArrowDown || keys.KeyS) iy += 1;

      if (ix !== 0 || iy !== 0) {
        const mag = Math.hypot(ix, iy);
        ix /= mag;
        iy /= mag;
        player.vx += ix * player.accel * dt;
        player.vy += iy * player.accel * dt;
      }

      // Apply smooth damping
      const damping = Math.pow(player.friction, dt * 60);
      player.vx *= damping;
      player.vy *= damping;

      // Clamp max speed (boosted during Phase 17 speed boost)
      const effectiveMax = speedBoostTimer > 0 ? player.maxSpeed * 1.48 : player.maxSpeed;
      const spd = Math.hypot(player.vx, player.vy);
      if (spd > effectiveMax) {
        player.vx = (player.vx / spd) * effectiveMax;
        player.vy = (player.vy / spd) * effectiveMax;
      }

      // Integrate position
      player.x += player.vx * dt;
      player.y += player.vy * dt;

      // Boundary collision controls (soft bounce on canvas edges)
      const margin = player.radius + 8;
      if (player.x < margin) {
        player.x = margin;
        player.vx = Math.abs(player.vx) * 0.4;
      } else if (player.x > W - margin) {
        player.x = W - margin;
        player.vx = -Math.abs(player.vx) * 0.4;
      }
      if (player.y < margin) {
        player.y = margin;
        player.vy = Math.abs(player.vy) * 0.4;
      } else if (player.y > H - margin) {
        player.y = H - margin;
        player.vy = -Math.abs(player.vy) * 0.4;
      }

      if (spd > 12) {
        player.angle = Math.atan2(player.vy, player.vx);
        const last = trail[trail.length - 1];
        if (!last || dist(last.x, last.y, player.x, player.y) > 4) {
          trail.push({ x: player.x, y: player.y });
          if (trail.length > 260) trail.shift();
        }
      }

      // Keep pantograph pen & handle synced with the player
      pen.x = player.x;
      pen.y = player.y;
      const synced = computeHandleFromPen(pen.x, pen.y, level);
      handle.x = clamp(synced.x, level.anchor.x + 40, W - 260);
      handle.y = clamp(synced.y, 70, H - 70);
    }

    // Phase 6: Jump gravity, running cycle, squash-and-stretch & movement dust
    if (player.z > 0 || player.vz > 0) {
      player.vz -= 820 * dt;
      player.z += player.vz * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        player.squash = 0.78;
        spawnParticles(player.x, player.y + 8, "#e8f4ff", 10);
        playTone(210, 0.07, "sine", 0.06);
      }
    }
    player.squash += (1 - player.squash) * Math.min(1, dt * 12);

    const curSpeed = Math.hypot(player.vx, player.vy);
    player.runCycle += curSpeed * dt * 0.085;
    moveSoundTimer -= dt;
    if (curSpeed > 75 && player.z <= 2 && moveSoundTimer <= 0) {
      const ratio = Math.min(1, curSpeed / player.maxSpeed);
      moveSoundTimer = Math.max(0.09, 0.22 - ratio * 0.11);
      playMoveSound(ratio);
    }
    dustTimer -= dt;
    if (curSpeed > 110 && player.z <= 2 && dustTimer <= 0) {
      dustTimer = 0.08;
      particles.push({
        x: player.x - Math.cos(player.angle) * 14 + (Math.random() - 0.5) * 6,
        y: player.y - Math.sin(player.angle) * 14 + (Math.random() - 0.5) * 6,
        vx: -player.vx * 0.15 + (Math.random() - 0.5) * 20,
        vy: -player.vy * 0.15 + (Math.random() - 0.5) * 20,
        life: 0.28,
        maxLife: 0.28,
        color: "#a8dcf5",
        r: 3.5 + Math.random() * 2.5
      });
    }

    // Phase 7: Collectible energy gear pickup & real-time score increase
    for (const item of activeItems) {
      if (item.collected) continue;
      if (dist(player.x, player.y, item.x, item.y) <= player.radius + 16) {
        item.collected = true;
        itemsCollected += 1;
        levelScore += item.value;
        spawnParticles(item.x, item.y, "#f5b942", 14);
        popups.push({
          x: item.x,
          y: item.y - 14,
          text: `+${item.value}`,
          color: "#f5b942",
          life: 0.9,
          maxLife: 0.9
        });
        playTone(680 + itemsCollected * 35, 0.09, "sine", 0.09);
        updateHUD();
      }
    }

    // Phase 8: Collectible coins detection & smooth collection animation
    for (const coin of activeCoins) {
      if (coin.collected) {
        if (coin.anim < 1) coin.anim = Math.min(1, coin.anim + dt * 2.8);
        continue;
      }
      if (dist(player.x, player.y, coin.x, coin.y) <= player.radius + 13) {
        coin.collected = true;
        coin.anim = 0.01;
        coinsCollected += 1;
        levelScore += coin.value;
        spawnParticles(coin.x, coin.y, "#ffe066", 10);
        popups.push({
          x: coin.x,
          y: coin.y - 12,
          text: `+${coin.value}`,
          color: "#ffe066",
          life: 0.75,
          maxLife: 0.75
        });
        playCoinSound(coinsCollected);
        updateHUD();
      }
    }

    // Phase 17: Update active power-up timers & pickup detection
    if (speedBoostTimer > 0) speedBoostTimer = Math.max(0, speedBoostTimer - dt);
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);

    for (const pu of activePowerUps) {
      if (pu.collected) continue;
      if (dist(player.x, player.y, pu.x, pu.y) <= player.radius + 17) {
        pu.collected = true;
        if (pu.type === "speed") {
          speedBoostTimer = 5.0;
          spawnParticles(pu.x, pu.y, "#38d6ff", 18);
          popups.push({ x: pu.x, y: pu.y - 16, text: "SPEED BOOST!", color: "#38d6ff", life: 1.1, maxLife: 1.1 });
          playTone(587.33, 0.08, "triangle", 0.09);
          setTimeout(() => playTone(880, 0.14, "triangle", 0.09), 65);
        } else {
          shieldTimer = 5.5;
          spawnParticles(pu.x, pu.y, "#3ee39b", 18);
          popups.push({ x: pu.x, y: pu.y - 16, text: "SHIELD ON!", color: "#3ee39b", life: 1.1, maxLife: 1.1 });
          playTone(523.25, 0.09, "sine", 0.09);
          setTimeout(() => playTone(783.99, 0.14, "sine", 0.09), 65);
        }
      }
    }

    // Phase 18: Hidden secret collectible discovery & reward animation
    for (const sec of activeSecrets) {
      if (sec.found) {
        if (sec.anim < 1) sec.anim = Math.min(1, sec.anim + dt * 1.8);
        continue;
      }
      if (dist(player.x, player.y, sec.x, sec.y) <= player.radius + 20) {
        sec.found = true;
        sec.anim = 0.01;
        secretsFound += 1;
        levelScore += sec.value;
        spawnParticles(sec.x, sec.y, "#00f5d4", 24);
        spawnParticles(sec.x, sec.y, "#ffe066", 16);
        popups.push({
          x: sec.x,
          y: sec.y - 18,
          text: `+${sec.value} SECRET!`,
          color: "#00f5d4",
          life: 1.4,
          maxLife: 1.4
        });
        playTone(523.25, 0.08, "triangle", 0.09);
        setTimeout(() => playTone(659.25, 0.09, "triangle", 0.09), 70);
        setTimeout(() => playTone(1046.5, 0.18, "sine", 0.1), 140);
        updateHUD();
      }
    }

    // Phase 13: Special bonus collectible detection & celebration
    for (const bonus of activeBonus) {
      if (bonus.collected) {
        if (bonus.anim < 1) bonus.anim = Math.min(1, bonus.anim + dt * 2.2);
        continue;
      }
      if (dist(player.x, player.y, bonus.x, bonus.y) <= player.radius + 17) {
        bonus.collected = true;
        bonus.anim = 0.01;
        bonusPoints += bonus.value;
        levelScore += bonus.value;
        spawnParticles(bonus.x, bonus.y, "#c77dff", 20);
        spawnParticles(bonus.x, bonus.y, "#ffe066", 12);
        popups.push({
          x: bonus.x,
          y: bonus.y - 16,
          text: `+${bonus.value} BONUS!`,
          color: "#d99bff",
          life: 1.15,
          maxLife: 1.15
        });
        playTone(660, 0.08, "triangle", 0.09);
        setTimeout(() => playTone(880, 0.1, "triangle", 0.09), 65);
        setTimeout(() => playTone(1174.66, 0.16, "sine", 0.09), 130);
        updateHUD();
      }
    }

    // Check active checkpoint collision using player position
    const cp = level.checkpoints[nextCheckpoint];
    if (cp && dist(player.x, player.y, cp.x, cp.y) <= level.hitRadius + player.radius * 0.7) {
      spawnParticles(cp.x, cp.y, "#3ee39b", 14);
      playTone(460 + nextCheckpoint * 55, 0.09, "triangle", 0.09);
      levelScore += 100;
      nextCheckpoint++;

      if (nextCheckpoint >= level.checkpoints.length) {
        // Level complete bonus
        const timeBonus = Math.max(0, Math.round(350 - levelTime * 12));
        const lifeBonus = lives * 100;
        levelScore += timeBonus + lifeBonus;
        score += levelScore;
        totalTime += levelTime;
        isDragging = false;
        playTone(740, 0.14, "sine", 0.1);
        setTimeout(() => playTone(980, 0.18, "sine", 0.09), 90);

        if (levelIndex + 1 < LEVELS.length) {
          if (levelIndex + 1 > unlockedLevel) {
            unlockedLevel = levelIndex + 1;
            try {
              localStorage.setItem("kp_unlocked_level", String(unlockedLevel));
            } catch (_) { }
            refreshLevelSelectUI();
          }
          state = "levelComplete";
          const rank = lives === 3 && levelTime < 18 ? "S" : lives >= 2 ? "A" : "B";
          spawnParticles(cp.x, cp.y, "#3ee39b", 28);
          spawnParticles(cp.x, cp.y, "#ffe066", 22);
          const elEyebrow = document.getElementById("complete-eyebrow");
          const elUnlock = document.getElementById("complete-unlock-msg");
          if (levelIndex === 1) {
            if (elEyebrow) elEyebrow.textContent = "VICTORY • LEVEL 2 CLEARED";
            document.getElementById("complete-title").textContent = "Level 2 Victory!";
            if (elUnlock) elUnlock.textContent = "🔓 Level 3 (Kinetic Gear) Unlocked!";
            btnNext.textContent = "Play Level 3";
          } else {
            if (elEyebrow) elEyebrow.textContent = "BLUEPRINT VERIFIED";
            document.getElementById("complete-title").textContent = `Level ${levelIndex + 1} Complete!`;
            if (elUnlock) elUnlock.textContent = "🔓 Level 2 (Wind Chicane Pro) Unlocked!";
            btnNext.textContent = "Next Level";
          }
          document.getElementById("complete-time").textContent = `${levelTime.toFixed(1)}s`;
          document.getElementById("complete-level-score").textContent = Math.round(levelScore);
          document.getElementById("complete-total-score").textContent = Math.round(score);
          const elCoins = document.getElementById("complete-coins");
          const elGears = document.getElementById("complete-gears");
          const elBonus = document.getElementById("complete-bonus");
          const elRank = document.getElementById("complete-rank");
          if (elCoins) elCoins.textContent = `${coinsCollected} / ${activeCoins.length}`;
          if (elGears) elGears.textContent = `${itemsCollected} / ${activeItems.length}`;
          if (elBonus) elBonus.textContent = `+${bonusPoints}`;
          if (elRank) elRank.textContent = rank;
          showOverlay(overlayLevelComplete);
        } else {
          state = "phaseComplete";
          const finalRank = score >= 4500 ? "S+" : score >= 3200 ? "S" : score >= 2200 ? "A" : "B";
          spawnParticles(cp.x, cp.y, "#3ee39b", 32);
          spawnParticles(cp.x, cp.y, "#ffe066", 28);
          spawnParticles(cp.x, cp.y, "#00f5d4", 24);
          document.getElementById("final-time").textContent = `${totalTime.toFixed(1)}s`;
          document.getElementById("final-score").textContent = Math.round(score);
          const elFRank = document.getElementById("final-rank");
          const elFCoins = document.getElementById("final-coins");
          const elFGears = document.getElementById("final-gears");
          const elFSecrets = document.getElementById("final-secrets");
          if (elFRank) elFRank.textContent = finalRank;
          if (elFCoins) elFCoins.textContent = `${coinsCollected} / ${activeCoins.length}`;
          if (elFGears) elFGears.textContent = `${itemsCollected} / ${activeItems.length}`;
          if (elFSecrets) elFSecrets.textContent = `${secretsFound} / ${activeSecrets.length}`;
          showOverlay(overlayPhaseComplete);
        }
      }
    }

    // Check hazard collisions (solid bounce + integrity hit; jump over when airborne)
    if (player.z <= 14) for (const h of level.hazards) {
      const hy = h.y + Math.sin(clock * h.speed + h.phase) * h.ampY;
      const minDist = h.r + player.radius;
      const d = dist(player.x, player.y, h.x, hy);
      if (d < minDist) {
        const nx = d > 0.001 ? (player.x - h.x) / d : 1;
        const ny = d > 0.001 ? (player.y - hy) / d : 0;
        // Push player outside the bumper and apply elastic bounce
        player.x = h.x + nx * minDist;
        player.y = hy + ny * minDist;
        pen.x = player.x;
        pen.y = player.y;
        player.vx = nx * 240;
        player.vy = ny * 240;

        if (invulnTimer <= 0 && shieldTimer <= 0) {
          lives -= 1;
          invulnTimer = 1.0;
          shakeTime = 0.28;
          spawnParticles(player.x, player.y, "#ff5468", 18);
          playTone(170, 0.18, "sawtooth", 0.1);

          if (lives <= 0) {
            state = "fail";
            isDragging = false;
            showOverlay(overlayFail);
          }
          break;
        }
      }
    }

    // Phase 5: Moving barrier obstacle collision detection (circle vs AABB; jump over when airborne)
    const barriers = level.barriers || [];
    if (player.z <= 14) for (const b of barriers) {
      const bx = b.x + Math.sin(clock * b.speed + b.phase) * (b.ampX || 0);
      const by = b.y + Math.sin(clock * b.speed + b.phase) * (b.ampY || 0);
      const halfW = b.w * 0.5;
      const halfH = b.h * 0.5;
      const closestX = clamp(player.x, bx - halfW, bx + halfW);
      const closestY = clamp(player.y, by - halfH, by + halfH);
      const dx = player.x - closestX;
      const dy = player.y - closestY;
      const d = Math.hypot(dx, dy);

      if (d < player.radius) {
        const nx = d > 0.001 ? dx / d : 0;
        const ny = d > 0.001 ? dy / d : -1;
        player.x = closestX + nx * player.radius;
        player.y = closestY + ny * player.radius;
        pen.x = player.x;
        pen.y = player.y;
        player.vx = nx * 260;
        player.vy = ny * 260;

        if (invulnTimer <= 0 && shieldTimer <= 0) {
          lives -= 1;
          invulnTimer = 1.05;
          shakeTime = 0.32;
          spawnParticles(closestX, closestY, "#ffb838", 20);
          playTone(150, 0.2, "sawtooth", 0.11);

          if (lives <= 0) {
            state = "fail";
            isDragging = false;
            showOverlay(overlayFail);
          }
          break;
        }
      }
    }

    updateHUD();
  }

  // Phase 2: Wind-powered mechanical racing environment & clear track
  const CLOUDS = [
    { x: 140, y: 78, s: 1.0, spd: 12 },
    { x: 460, y: 58, s: 0.85, spd: 9 },
    { x: 780, y: 92, s: 1.15, spd: 14 },
    { x: 1020, y: 66, s: 0.78, spd: 10 }
  ];

  const WIND_LINES = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 95) % (W + 160),
    y: 55 + ((i * 47) % (H - 110)),
    len: 55 + (i % 4) * 28,
    spd: 110 + (i % 5) * 32,
    alpha: 0.1 + (i % 3) * 0.06
  }));

  function drawGear(cx, cy, outerR, teeth, angle, color, strokeColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const innerR = outerR * 0.8;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / teeth * 0.25;
      const a2 = a0 + (Math.PI * 2) / teeth * 0.5;
      const a3 = a0 + (Math.PI * 2) / teeth * 0.75;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1a2a";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawWindTurbine(tx, ty, height, bladeLen, angle, scale = 1) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);

    // Tower
    ctx.fillStyle = "#1f374f";
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.lineTo(3, -height);
    ctx.lineTo(-3, -height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 220, 255, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Blades
    ctx.translate(0, -height);
    ctx.rotate(angle);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(bladeLen, -5);
      ctx.lineTo(bladeLen + 4, 0);
      ctx.lineTo(bladeLen * 0.4, 5);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fillStyle = "rgba(220, 240, 255, 0.72)";
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 214, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Hub
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f5b942";
    ctx.fill();
    ctx.strokeStyle = "#102030";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawRacingEnvironment() {
    // 1. Atmospheric sky gradient (unique violet-amber storm ridge for Level 3!)
    const isLevel3 = levelIndex === 2;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isLevel3) {
      sky.addColorStop(0, "#190c2e");
      sky.addColorStop(0.42, "#32184c");
      sky.addColorStop(0.7, "#522546");
      sky.addColorStop(1, "#180f24");
    } else {
      sky.addColorStop(0, "#0c2038");
      sky.addColorStop(0.42, "#153656");
      sky.addColorStop(0.68, "#1e4b68");
      sky.addColorStop(1, "#0d1f2d");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm wind-glow sun on the horizon
    const sun = ctx.createRadialGradient(W * 0.76, 175, 10, W * 0.76, 175, 190);
    sun.addColorStop(0, "rgba(245, 185, 66, 0.34)");
    sun.addColorStop(0.5, "rgba(245, 185, 66, 0.08)");
    sun.addColorStop(1, "rgba(245, 185, 66, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, 370);

    // 2. Drifting clouds
    for (const c of CLOUDS) {
      const cx = ((c.x + clock * c.spd) % (W + 220)) - 110;
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.scale(c.s, c.s);
      ctx.fillStyle = "rgba(210, 236, 255, 0.09)";
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(26, -8, 32, 0, Math.PI * 2);
      ctx.arc(58, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Distant rolling hills
    ctx.fillStyle = "#10283d";
    ctx.beginPath();
    ctx.moveTo(0, 250);
    for (let x = 0; x <= W; x += 60) {
      ctx.lineTo(x, 225 + Math.sin(x * 0.008) * 24 + Math.cos(x * 0.015) * 10);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // 4. Wind-powered turbines across the horizon
    drawWindTurbine(235, 242, 110, 44, clock * 1.45, 0.9);
    drawWindTurbine(365, 232, 130, 52, clock * 1.15 + 1.2, 1.0);
    drawWindTurbine(555, 238, 95, 38, clock * 1.7 + 0.5, 0.8);
    drawWindTurbine(875, 235, 138, 56, clock * 1.25 + 2.1, 1.05);
    drawWindTurbine(1015, 246, 102, 42, clock * 1.6 + 0.9, 0.86);

    // 5. Mechanical ground field with interlocking brass/steel gears
    ctx.fillStyle = "#0e2230";
    ctx.fillRect(0, 240, W, H - 240);

    // Distant rotating gears embedded in the mechanical valley
    drawGear(150, 545, 58, 12, clock * 0.45, "rgba(245, 185, 66, 0.14)", "rgba(245, 185, 66, 0.3)");
    drawGear(236, 570, 38, 8, -clock * 0.675, "rgba(56, 214, 255, 0.12)", "rgba(56, 214, 255, 0.28)");
    drawGear(960, 540, 64, 14, -clock * 0.38, "rgba(245, 185, 66, 0.14)", "rgba(245, 185, 66, 0.3)");
    drawGear(1042, 505, 34, 8, clock * 0.66, "rgba(56, 214, 255, 0.12)", "rgba(56, 214, 255, 0.28)");

    // Subtle control zone framing on left for the pantograph handle
    ctx.fillStyle = "rgba(245, 185, 66, 0.045)";
    ctx.fillRect(0, 0, 390, H);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(390, 0);
    ctx.lineTo(390, H);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(245, 185, 66, 0.45)";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("CONTROL ZONE", 18, 28);

    // 6. Moving wind ribbons
    ctx.save();
    for (const w of WIND_LINES) {
      const wx = ((w.x + clock * w.spd) % (W + 200)) - 100;
      ctx.strokeStyle = `rgba(165, 235, 255, ${w.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wx, w.y);
      ctx.quadraticCurveTo(wx + w.len * 0.5, w.y - 6, wx + w.len, w.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRacingTrack(level) {
    const cps = level.checkpoints;
    if (cps.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(cps[0].x, cps[0].y);
      for (let i = 1; i < cps.length; i++) {
        ctx.lineTo(cps[i].x, cps[i].y);
      }
    };

    // Outer shoulder shadow
    tracePath();
    ctx.strokeStyle = "rgba(5, 12, 20, 0.72)";
    ctx.lineWidth = 78;
    ctx.stroke();

    // Red/white racing kerb border
    tracePath();
    ctx.strokeStyle = "rgba(235, 244, 255, 0.78)";
    ctx.lineWidth = 64;
    ctx.stroke();

    tracePath();
    ctx.strokeStyle = "#e04f5f";
    ctx.lineWidth = 64;
    ctx.setLineDash([18, 18]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Asphalt racing surface
    tracePath();
    ctx.strokeStyle = "#243242";
    ctx.lineWidth = 52;
    ctx.stroke();

    // Subtle track sheen
    tracePath();
    ctx.strokeStyle = "rgba(56, 214, 255, 0.08)";
    ctx.lineWidth = 42;
    ctx.stroke();

    // Dashed center racing line
    tracePath();
    ctx.strokeStyle = "rgba(245, 232, 180, 0.65)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 12]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Directional chevron arrows along the track
    ctx.strokeStyle = "rgba(56, 214, 255, 0.45)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < cps.length - 1; i++) {
      const a = cps[i];
      const b = cps[i + 1];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(4, 0);
      ctx.lineTo(-6, 8);
      ctx.stroke();
      ctx.restore();
    }

    // Clear Start Gate & Checkered Finish Line Gate
    const start = cps[0];
    const finish = cps[cps.length - 1];
    const prev = cps[cps.length - 2];
    const finAng = Math.atan2(finish.y - prev.y, finish.x - prev.x);

    // Checkered finish strip perpendicular to track
    ctx.save();
    ctx.translate(finish.x, finish.y);
    ctx.rotate(finAng + Math.PI / 2);
    const cols = 8;
    const rows = 2;
    const sq = 7;
    const stripW = cols * sq;
    const stripH = rows * sq;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#10161e";
        ctx.fillRect(-stripW / 2 + c * sq, -stripH / 2 + r * sq, sq, sq);
      }
    }
    ctx.strokeStyle = "#f5b942";
    ctx.lineWidth = 2;
    ctx.strokeRect(-stripW / 2, -stripH / 2, stripW, stripH);

    // Gantry posts at each side of the finish line
    [-stripW / 2 - 4, stripW / 2 + 4].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f5b942";
      ctx.shadowColor = "#f5b942";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.restore();

    // Start & Finish labels
    [
      { pt: start, label: "START", color: "#3ee39b" },
      { pt: finish, label: "FINISH", color: "#f5b942" }
    ].forEach(({ pt, label, color }) => {
      ctx.fillStyle = "rgba(8, 20, 34, 0.78)";
      ctx.beginPath();
      ctx.roundRect(pt.x - 28, pt.y - 49, 56, 17, 5);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.font = "800 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, pt.x, pt.y - 37);
    });

    ctx.restore();
  }

  function drawBlueprintPath(level) {
    const cps = level.checkpoints;
    if (cps.length < 2) return;

    // Guide line
    ctx.save();
    ctx.strokeStyle = "rgba(56, 214, 255, 0.22)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(cps[0].x, cps[0].y);
    for (let i = 1; i < cps.length; i++) {
      ctx.lineTo(cps[i].x, cps[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Checkpoints
    cps.forEach((cp, i) => {
      const done = i < nextCheckpoint;
      const active = i === nextCheckpoint;

      if (active) {
        const pulse = 1 + Math.sin(clock * 6) * 0.16;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, level.hitRadius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(62, 227, 155, 0.18)";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#3ee39b";
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(cp.x, cp.y, done ? 11 : active ? 14 : 10, 0, Math.PI * 2);
      ctx.fillStyle = done ? "#3ee39b" : active ? "#e8fff4" : "#102840";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = done ? "#3ee39b" : active ? "#3ee39b" : "rgba(56, 214, 255, 0.55)";
      ctx.stroke();

      ctx.fillStyle = done ? "#041a12" : active ? "#041a12" : "#8fdfff";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(done ? "✓" : String(i + 1), cp.x, cp.y + 0.5);
    });
  }

  function drawHazards(level) {
    for (const h of level.hazards) {
      const hy = h.y + Math.sin(clock * h.speed + h.phase) * h.ampY;
      ctx.save();
      ctx.beginPath();
      ctx.arc(h.x, hy, h.r + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 84, 104, 0.12)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(h.x, hy, h.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 84, 104, 0.28)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#ff5468";
      ctx.stroke();

      // Inner gear X
      ctx.strokeStyle = "rgba(255, 190, 200, 0.75)";
      ctx.lineWidth = 2;
      const d = h.r * 0.42;
      ctx.beginPath();
      ctx.moveTo(h.x - d, hy - d);
      ctx.lineTo(h.x + d, hy + d);
      ctx.moveTo(h.x + d, hy - d);
      ctx.lineTo(h.x - d, hy + d);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBarriers(level) {
    const barriers = level.barriers || [];
    for (const b of barriers) {
      const bx = b.x + Math.sin(clock * b.speed + b.phase) * (b.ampX || 0);
      const by = b.y + Math.sin(clock * b.speed + b.phase) * (b.ampY || 0);

      // Draw faint rail guide showing the barrier's travel path
      ctx.save();
      ctx.strokeStyle = "rgba(255, 184, 56, 0.22)";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(b.x - (b.ampX || 0), b.y - (b.ampY || 0));
      ctx.lineTo(b.x + (b.ampX || 0), b.y + (b.ampY || 0));
      ctx.stroke();
      ctx.setLineDash([]);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.roundRect(bx - b.w / 2, by - b.h / 2 + 4, b.w, b.h, 5);
      ctx.fill();

      // Barrier body with hazard stripes
      ctx.beginPath();
      ctx.roundRect(bx - b.w / 2, by - b.h / 2, b.w, b.h, 5);
      ctx.fillStyle = "#ff9f2e";
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = "#1b2028";
      const stripeW = 12;
      for (let sx = -b.w; sx < b.w + b.h; sx += stripeW * 2) {
        ctx.beginPath();
        ctx.moveTo(bx + sx, by - b.h);
        ctx.lineTo(bx + sx + stripeW, by - b.h);
        ctx.lineTo(bx + sx - b.h + stripeW, by + b.h);
        ctx.lineTo(bx + sx - b.h, by + b.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Glowing warning border & end beacons
      ctx.save();
      ctx.strokeStyle = "#ff5468";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - b.w / 2, by - b.h / 2, b.w, b.h, 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTrail() {
    if (trail.length < 2) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (let i = 1; i < trail.length; i++) {
      ctx.lineTo(trail[i].x, trail[i].y);
    }
    ctx.strokeStyle = "rgba(56, 214, 255, 0.65)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "#38d6ff";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
  }

  function drawPantograph(level) {
    // Phase 4: Movable rail-mounted anchor carriage
    const A = { x: level.anchor.x, y: visAnchorY };
    const Hpt = visHandle;
    const P = visPen;

    // 1. Vertical mechanical guide rail for the movable pivot carriage
    const railTop = 120;
    const railBottom = H - 120;
    ctx.save();
    ctx.fillStyle = "rgba(18, 36, 56, 0.9)";
    ctx.strokeStyle = "rgba(130, 185, 230, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(A.x - 16, railTop, 32, railBottom - railTop, 10);
    ctx.fill();
    ctx.stroke();

    // Rail inner track slot
    ctx.fillStyle = "rgba(56, 214, 255, 0.16)";
    ctx.fillRect(A.x - 3, railTop + 14, 6, railBottom - railTop - 28);

    // Rail end-stops
    [railTop, railBottom].forEach((ry) => {
      ctx.fillStyle = "#2b4a68";
      ctx.fillRect(A.x - 20, ry - 6, 40, 12);
      ctx.strokeStyle = "#f5b942";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(A.x - 20, ry - 6, 40, 12);
    });
    ctx.restore();

    // 2. Scaling projection ray (shows linear magnification Pivot -> Handle -> Pen)
    const dAH = Math.hypot(Hpt.x - A.x, Hpt.y - A.y);
    const dAP = Math.hypot(P.x - A.x, P.y - A.y);
    ctx.save();
    ctx.strokeStyle = "rgba(56, 214, 255, 0.34)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(P.x, P.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Linked parallelogram mechanical elbow joints
    const dx = P.x - A.x;
    const dy = P.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const offset = clamp(len * 0.17, 28, 76);

    const elbow1 = { x: (A.x + Hpt.x) * 0.5 + nx * offset, y: (A.y + Hpt.y) * 0.5 + ny * offset };
    const elbow2 = { x: (A.x + P.x) * 0.5 + nx * (offset * 1.45), y: (A.y + P.y) * 0.5 + ny * (offset * 1.45) };
    const elbow3 = { x: (Hpt.x + P.x) * 0.5 - nx * (offset * 0.65), y: (Hpt.y + P.y) * 0.5 - ny * (offset * 0.65) };

    // Bevelled mechanical arm helper with inner milled slot
    function drawMechArm(p1, p2, width, mainColor, trimColor) {
      ctx.save();
      ctx.lineCap = "round";
      // Shadow
      ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      ctx.lineWidth = width + 4;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y + 3);
      ctx.lineTo(p2.x, p2.y + 3);
      ctx.stroke();
      // Outer metallic beam
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      // Inner milled groove
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = Math.max(2, width * 0.28);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // Draw linked mechanical arms
    drawMechArm(A, elbow1, 10, "rgba(116, 162, 204, 0.68)", "rgba(10, 22, 36, 0.65)");
    drawMechArm(elbow1, Hpt, 10, "rgba(116, 162, 204, 0.68)", "rgba(10, 22, 36, 0.65)");
    drawMechArm(A, elbow2, 12, "rgba(148, 198, 240, 0.72)", "rgba(12, 26, 44, 0.65)");
    drawMechArm(elbow2, P, 12, "rgba(148, 198, 240, 0.72)", "rgba(12, 26, 44, 0.65)");
    drawMechArm(Hpt, elbow3, 8, "rgba(245, 185, 66, 0.65)", "rgba(40, 24, 6, 0.55)");
    drawMechArm(elbow3, P, 8, "rgba(56, 214, 255, 0.65)", "rgba(6, 26, 42, 0.55)");

    // Rotating gear rivets at linked joints
    [elbow1, elbow2, elbow3].forEach((j, idx) => {
      drawGear(j.x, j.y, 9.5, 6, clock * (idx % 2 === 0 ? 1.4 : -1.4), "#f5b942", "#16304c");
      ctx.beginPath();
      ctx.arc(j.x, j.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#e8f4ff";
      ctx.fill();
    });

    // Sliding anchor carriage block
    ctx.save();
    ctx.fillStyle = "#1f3e5c";
    ctx.strokeStyle = "#f5b942";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(A.x - 20, A.y - 18, 40, 36, 8);
    ctx.fill();
    ctx.stroke();
    drawGear(A.x, A.y, 11, 8, -clock * 0.9, "#38d6ff", "#0e2234");
    ctx.beginPath();
    ctx.arc(A.x, A.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();

    // Brass control handle (input joint)
    ctx.save();
    ctx.beginPath();
    ctx.arc(Hpt.x, Hpt.y, isDragging ? 22 : 18, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(245, 185, 66, 0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(Hpt.x, Hpt.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#f5b942";
    ctx.shadowColor = "#f5b942";
    ctx.shadowBlur = isDragging ? 18 : 10;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff2c9";
    ctx.stroke();
    ctx.restore();

    // Pen output collar
    ctx.save();
    ctx.beginPath();
    ctx.arc(P.x, P.y, 9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(56, 214, 255, 0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Live scaling ratio badge on the canvas
    const liveRatio = dAH > 8 ? (dAP / dAH).toFixed(2) : level.scale.toFixed(2);
    ctx.save();
    ctx.fillStyle = "rgba(8, 20, 34, 0.78)";
    ctx.strokeStyle = "rgba(56, 214, 255, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(18, H - 56, 232, 38, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38d6ff";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`SCALE: ${liveRatio}×`, 30, H - 33);
    ctx.fillStyle = "#f5b942";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.fillText(`H:${Math.round(dAH)}px → P:${Math.round(dAP)}px`, 122, H - 33);
    ctx.restore();

    // Compact labels
    ctx.fillStyle = "rgba(232, 244, 255, 0.75)";
    ctx.font = "600 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SLIDING PIVOT", A.x, A.y + 32);
    ctx.fillStyle = "rgba(245, 185, 66, 0.95)";
    ctx.fillText("HANDLE", Hpt.x, Hpt.y + 28);
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlayer() {
    const blink = invulnTimer > 0 && Math.floor(clock * 16) % 2 === 0;
    const spd = Math.hypot(player.vx, player.vy);
    const airborne = player.z > 1;
    const altScale = 1 + player.z * 0.008;
    const runBob = airborne ? 0 : Math.sin(player.runCycle * 2) * Math.min(2.5, spd * 0.01);
    const stretchX = player.squash * altScale;
    const stretchY = (1 / Math.sqrt(Math.max(0.5, player.squash))) * altScale;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Ground shadow (expands & softens as player jumps higher)
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.14, 0.4 - player.z * 0.005)})`;
    ctx.beginPath();
    ctx.ellipse(0, 8, 19 + player.z * 0.15, 11 + player.z * 0.08, player.angle, 0, Math.PI * 2);
    ctx.fill();

    // Lift player visually when jumping
    ctx.translate(0, -player.z + runBob);
    ctx.rotate(player.angle);
    ctx.scale(stretchX, stretchY);

    // Animated wind-jet thruster when moving or jumping
    if (spd > 25 || airborne) {
      const jet = Math.min(22, spd * 0.07 + (airborne ? 10 : 0)) + Math.sin(clock * 42) * 3;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-14 - jet, 0);
      ctx.lineTo(-14, 6);
      ctx.closePath();
      ctx.fillStyle = airborne ? "rgba(62, 227, 155, 0.85)" : "rgba(56, 214, 255, 0.78)";
      ctx.fill();
    }

    // Animated running/spinning wheels
    const wheelSlide = Math.sin(player.runCycle) * (airborne ? 1.5 : Math.min(3, spd * 0.012));
    ctx.fillStyle = "#0e1824";
    ctx.strokeStyle = "#8ab4dc";
    ctx.lineWidth = 1.5;
    [
      { x: -10 + wheelSlide, y: -12 },
      { x: 9 - wheelSlide, y: -11 },
      { x: -10 - wheelSlide, y: 12 },
      { x: 9 + wheelSlide, y: 11 }
    ].forEach((w) => {
      ctx.beginPath();
      ctx.roundRect(w.x - 5, w.y - 3, 10, 6, 2);
      ctx.fill();
      ctx.stroke();
    });

    // Sleek brass & cyan racer chassis
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(6, -11);
    ctx.lineTo(-15, -9);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-15, 9);
    ctx.lineTo(6, 11);
    ctx.closePath();
    ctx.fillStyle = blink ? "#ff5468" : airborne ? "#3ee39b" : "#f5b942";
    ctx.shadowColor = blink ? "#ff5468" : airborne ? "#3ee39b" : "#38d6ff";
    ctx.shadowBlur = airborne ? 18 : 12;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff5d6";
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Cockpit glass
    ctx.beginPath();
    ctx.ellipse(3, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#12324d";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#38d6ff";
    ctx.stroke();

    // Nose beacon
    ctx.beginPath();
    ctx.arc(16, 0, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#38d6ff";
    ctx.fill();

    ctx.restore();
  }

  function drawItems() {
    for (const item of activeItems) {
      if (item.collected) continue;
      const bob = Math.sin(clock * 4 + item.phase) * 4;
      const iy = item.y + bob;

      ctx.save();
      // Outer golden halo
      ctx.beginPath();
      ctx.arc(item.x, iy, 16, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 185, 66, 0.2)";
      ctx.fill();

      // Rotating collectible gear coin
      drawGear(item.x, iy, 11, 6, clock * 2.2 + item.phase, "#f5b942", "#fff2c2");

      // Bright center core
      ctx.beginPath();
      ctx.arc(item.x, iy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff9e0";
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCoins() {
    for (const coin of activeCoins) {
      if (coin.collected && coin.anim >= 1) continue;

      const t = coin.anim;
      const bob = coin.collected ? -t * 36 : Math.sin(clock * 4.5 + coin.phase) * 3;
      const spinX = Math.max(0.18, Math.abs(Math.cos(clock * (coin.collected ? 18 : 4) + coin.phase)));
      const scale = coin.collected ? 1 + t * 0.65 : 1;
      const alpha = coin.collected ? Math.max(0, 1 - t) : 1;
      const cy = coin.y + bob;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Expanding golden ring during collection animation
      if (coin.collected) {
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 12 + t * 28, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffe066";
        ctx.lineWidth = Math.max(1, 3 * (1 - t));
        ctx.stroke();
      }

      ctx.translate(coin.x, cy);
      ctx.scale(spinX * scale, scale);

      // Outer gold rim
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd43b";
      ctx.shadowColor = "#ffe066";
      ctx.shadowBlur = coin.collected ? 18 : 10;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#fff3bf";
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner coin gleam
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.strokeStyle = "#d99a00";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawSecrets() {
    if (activeSecrets.length === 0) return;

    for (const sec of activeSecrets) {
      if (sec.found && sec.anim >= 1) continue;

      const d = dist(player.x, player.y, sec.x, sec.y);
      const revealed = sec.found || d < 145;

      // Clear clue beacon ring (always subtly visible so players can hunt them)
      if (!sec.found) {
        const pulse = (clock * 1.6 + sec.phase) % 1;
        ctx.save();
        ctx.beginPath();
        ctx.arc(sec.x, sec.y, 12 + pulse * 30, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 245, 212, ${(1 - pulse) * (revealed ? 0.85 : 0.45)})`;
        ctx.lineWidth = revealed ? 2.5 : 1.5;
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tiny clue label when close or faint "?" marker from afar
        ctx.fillStyle = revealed ? "#00f5d4" : "rgba(0, 245, 212, 0.55)";
        ctx.font = revealed ? "700 10px Segoe UI, sans-serif" : "700 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(revealed ? "✦ SECRET" : "?", sec.x, sec.y + 4);
        ctx.restore();
      }

      // Secret relic reward & discovery animation
      if (revealed) {
        const t = sec.anim;
        const bob = sec.found ? -t * 48 : Math.sin(clock * 4 + sec.phase) * 4;
        const alpha = sec.found ? Math.max(0, 1 - t) : 0.92;
        const scale = sec.found ? 1 + t * 0.95 : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (sec.found) {
          ctx.beginPath();
          ctx.arc(sec.x, sec.y, 16 + t * 46, 0, Math.PI * 2);
          ctx.strokeStyle = "#00f5d4";
          ctx.lineWidth = Math.max(1, 4 * (1 - t));
          ctx.stroke();
        }
        ctx.translate(sec.x, sec.y + bob);
        ctx.rotate(clock * (sec.found ? 9 : 2.2) + sec.phase);
        ctx.scale(scale, scale);

        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(11, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.fillStyle = "#00f5d4";
        ctx.shadowColor = "#00f5d4";
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
        ctx.restore();
      }
    }

    // Small clue HUD badge showing remaining hidden secrets on Level 3
    ctx.save();
    ctx.fillStyle = "rgba(8, 20, 34, 0.8)";
    ctx.strokeStyle = "rgba(0, 245, 212, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(18, 42, 224, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#00f5d4";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`✦ SECRETS: ${secretsFound}/${activeSecrets.length} (Follow ? Rings)`, 28, 61);
    ctx.restore();
  }

  function drawPowerUps() {
    for (const pu of activePowerUps) {
      if (pu.collected) continue;
      const bob = Math.sin(clock * 4.2 + pu.phase) * 4;
      const py = pu.y + bob;
      const isSpeed = pu.type === "speed";
      const color = isSpeed ? "#38d6ff" : "#3ee39b";

      ctx.save();
      ctx.translate(pu.x, py);
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fillStyle = isSpeed ? "rgba(56, 214, 255, 0.2)" : "rgba(62, 227, 155, 0.2)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isSpeed ? "⚡" : "🛡", 0, 1);
      ctx.restore();
    }

    // Protective shield bubble around player when active
    if (shieldTimer > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(player.x, player.y - player.z, player.radius + 11 + Math.sin(clock * 12) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = "#3ee39b";
      ctx.fillStyle = "rgba(62, 227, 155, 0.14)";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#3ee39b";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Active power-up status pills in bottom-right
    let badgeX = W - 22;
    if (speedBoostTimer > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 34, 0.85)";
      ctx.strokeStyle = "#38d6ff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(badgeX - 132, H - 52, 132, 32, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38d6ff";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⚡ BOOST ${speedBoostTimer.toFixed(1)}s`, badgeX - 66, H - 32);
      ctx.restore();
      badgeX -= 142;
    }
    if (shieldTimer > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 34, 0.85)";
      ctx.strokeStyle = "#3ee39b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(badgeX - 132, H - 52, 132, 32, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3ee39b";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`🛡 SHIELD ${shieldTimer.toFixed(1)}s`, badgeX - 66, H - 32);
      ctx.restore();
    }
  }

  function drawBonusItems() {
    for (const b of activeBonus) {
      if (b.collected && b.anim >= 1) continue;
      const t = b.anim;
      const bob = b.collected ? -t * 42 : Math.sin(clock * 3.8 + b.phase) * 5;
      const alpha = b.collected ? Math.max(0, 1 - t) : 1;
      const scale = b.collected ? 1 + t * 0.85 : 1 + Math.sin(clock * 5 + b.phase) * 0.08;
      const by = b.y + bob;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(b.x, by);
      ctx.rotate(clock * (b.collected ? 8 : 1.8) + b.phase);
      ctx.scale(scale, scale);

      // Glowing magenta diamond crystal star
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 15 : 7;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#c77dff";
      ctx.shadowColor = "#d99bff";
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#fff0ff";
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPopups() {
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = "800 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = pop.color;
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const level = LEVELS[levelIndex];
    drawRacingEnvironment();
    drawRacingTrack(level);
    drawBlueprintPath(level);
    drawCoins();
    drawItems();
    drawBonusItems();
    drawPowerUps();
    drawSecrets();
    drawHazards(level);
    drawBarriers(level);
    drawTrail();
    drawPantograph(level);
    drawPlayer();
    drawParticles();
    drawPopups();

    // Real-time on-canvas score & items pill
    ctx.save();
    ctx.fillStyle = "rgba(8, 20, 34, 0.8)";
    ctx.strokeStyle = "rgba(245, 185, 66, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(W - 318, 42, 296, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5b942";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${Math.round(score + levelScore)}`, W - 304, 62);
    ctx.fillStyle = "#ffe066";
    ctx.fillText(`COINS: ${coinsCollected}/${activeCoins.length}`, W - 208, 62);
    ctx.fillStyle = "#3ee39b";
    ctx.textAlign = "right";
    ctx.fillText(`GEARS: ${itemsCollected}/${activeItems.length}`, W - 36, 62);
    ctx.restore();

    // Level name badge inside canvas
    ctx.fillStyle = "rgba(142, 169, 196, 0.85)";
    ctx.font = "600 13px Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`BLUEPRINT ${levelIndex + 1}: ${level.name.toUpperCase()}`, W - 22, 28);

    ctx.restore();
  }

  // Main loop
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  refreshLevelSelectUI();
  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
