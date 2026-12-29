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

  // Audio synth (no external files)
  let audioCtx = null;
  let soundEnabled = true;

  function playTone(freq, duration = 0.09, type = "sine", volume = 0.08) {
    if (!soundEnabled) return;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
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
      hazards: []
    },
    {
      name: "Precision Arch",
      hint: "Level 2: Steer around the red hazard bumpers to complete the upper & lower arch.",
      anchor: { x: 100, y: 320 },
      scale: 1.85,
      hitRadius: 26,
      checkpoints: [
        { x: 430, y: 455 },
        { x: 485, y: 325 },
        { x: 565, y: 190 },
        { x: 680, y: 145 },
        { x: 795, y: 190 },
        { x: 880, y: 300 },
        { x: 950, y: 430 },
        { x: 840, y: 495 },
        { x: 685, y: 475 }
      ],
      hazards: [
        { x: 685, y: 285, r: 34, ampY: 0, speed: 0, phase: 0 },
        { x: 615, y: 410, r: 28, ampY: 0, speed: 0, phase: 0 }
      ]
    },
    {
      name: "Kinetic Gear",
      hint: "Level 3: Watch the oscillating bumper! Clear the diamond-star blueprint.",
      anchor: { x: 95, y: 310 },
      scale: 1.95,
      hitRadius: 24,
      checkpoints: [
        { x: 470, y: 310 },
        { x: 555, y: 175 },
        { x: 695, y: 120 },
        { x: 835, y: 175 },
        { x: 945, y: 310 },
        { x: 835, y: 445 },
        { x: 695, y: 505 },
        { x: 555, y: 445 },
        { x: 695, y: 310 },
        { x: 810, y: 310 }
      ],
      hazards: [
        { x: 625, y: 245, r: 26, ampY: 0, speed: 0, phase: 0 },
        { x: 765, y: 375, r: 26, ampY: 0, speed: 0, phase: 0 },
        { x: 695, y: 210, r: 24, ampY: 38, speed: 2.2, phase: 0.4 }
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
  let isDragging = false;
  let trail = [];
  let particles = [];

  // Phase 3: Controllable player racer state
  const keys = Object.create(null);
  const player = {
    x: 420,
    y: 360,
    vx: 0,
    vy: 0,
    angle: 0,
    radius: 17,
    accel: 920,
    maxSpeed: 310,
    friction: 0.88
  };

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

  // Keyboard controls (WASD / Arrow keys) for smooth player movement
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Buttons
  btnStart.addEventListener("click", () => {
    loadLevel(0, false);
    state = "playing";
    showOverlay(null);
    playTone(520, 0.12, "triangle", 0.08);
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
    btnSound.textContent = soundEnabled ? "SFX: On" : "SFX: Off";
  });

  // Update simulation
  function update(dt) {
    clock += dt;

    // Update particles always
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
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

      // Clamp max speed
      const spd = Math.hypot(player.vx, player.vy);
      if (spd > player.maxSpeed) {
        player.vx = (player.vx / spd) * player.maxSpeed;
        player.vy = (player.vy / spd) * player.maxSpeed;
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
          state = "levelComplete";
          document.getElementById("complete-title").textContent = `Level ${levelIndex + 1} Complete!`;
          document.getElementById("complete-time").textContent = `${levelTime.toFixed(1)}s`;
          document.getElementById("complete-level-score").textContent = Math.round(levelScore);
          document.getElementById("complete-total-score").textContent = Math.round(score);
          showOverlay(overlayLevelComplete);
        } else {
          state = "phaseComplete";
          document.getElementById("final-time").textContent = `${totalTime.toFixed(1)}s`;
          document.getElementById("final-score").textContent = Math.round(score);
          showOverlay(overlayPhaseComplete);
        }
      }
    }

    // Check hazard collisions (solid bounce + integrity hit)
    for (const h of level.hazards) {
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

        if (invulnTimer <= 0) {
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
    // 1. Atmospheric dusk-to-horizon sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0c2038");
    sky.addColorStop(0.42, "#153656");
    sky.addColorStop(0.68, "#1e4b68");
    sky.addColorStop(1, "#0d1f2d");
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

    // Start & Finish checkered markers
    const start = cps[0];
    const finish = cps[cps.length - 1];
    [
      { pt: start, label: "START", color: "#3ee39b" },
      { pt: finish, label: "FINISH", color: "#f5b942" }
    ].forEach(({ pt, label, color }) => {
      ctx.fillStyle = color;
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, pt.x, pt.y - 38);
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
    const A = level.anchor;
    const Hpt = handle;
    const P = pen;

    // Parallelogram elbow joints for authentic mechanical pantograph look
    const dx = P.x - A.x;
    const dy = P.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const offset = clamp(len * 0.16, 26, 72);

    const elbow1 = { x: (A.x + Hpt.x) * 0.5 + nx * offset, y: (A.y + Hpt.y) * 0.5 + ny * offset };
    const elbow2 = { x: (A.x + P.x) * 0.5 + nx * (offset * 1.45), y: (A.y + P.y) * 0.5 + ny * (offset * 1.45) };
    const elbow3 = { x: (Hpt.x + P.x) * 0.5 - nx * (offset * 0.7), y: (Hpt.y + P.y) * 0.5 - ny * (offset * 0.7) };

    // Arms helper
    function beam(p1, p2, width, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // Secondary linkage struts
    beam(A, elbow1, 7, "rgba(130, 175, 215, 0.35)");
    beam(elbow1, Hpt, 7, "rgba(130, 175, 215, 0.35)");
    beam(A, elbow2, 8, "rgba(148, 198, 240, 0.42)");
    beam(elbow2, P, 8, "rgba(148, 198, 240, 0.42)");
    beam(Hpt, elbow3, 6, "rgba(245, 185, 66, 0.32)");
    beam(elbow3, P, 6, "rgba(56, 214, 255, 0.35)");

    // Main drive rod
    beam(A, P, 3, "rgba(56, 214, 255, 0.25)");

    // Rivets
    [elbow1, elbow2, elbow3].forEach((j) => {
      ctx.beginPath();
      ctx.arc(j.x, j.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#b9d8f4";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#16304c";
      ctx.stroke();
    });

    // Fixed anchor pivot
    ctx.beginPath();
    ctx.arc(A.x, A.y, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#1b3652";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8ab4dc";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(A.x, A.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#e8f4ff";
    ctx.fill();

    // Brass control handle (player drags)
    ctx.save();
    ctx.beginPath();
    ctx.arc(Hpt.x, Hpt.y, isDragging ? 20 : 17, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(245, 185, 66, 0.2)";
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

    // Glowing pen nib (scaled output)
    const blink = invulnTimer > 0 && Math.floor(clock * 16) % 2 === 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(P.x, P.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = blink ? "rgba(255, 84, 104, 0.35)" : "rgba(56, 214, 255, 0.24)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(P.x, P.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = blink ? "#ff5468" : "#38d6ff";
    ctx.shadowColor = blink ? "#ff5468" : "#38d6ff";
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();

    // Compact labels
    ctx.fillStyle = "rgba(232, 244, 255, 0.65)";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PIVOT", A.x, A.y + 28);
    ctx.fillStyle = "rgba(245, 185, 66, 0.9)";
    ctx.fillText("HANDLE", Hpt.x, Hpt.y + 28);
    ctx.fillStyle = "rgba(56, 214, 255, 0.95)";
    ctx.fillText(`PEN (${level.scale.toFixed(2)}×)`, P.x, P.y - 20);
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

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Thruster wind-jet glow when moving
    if (spd > 25) {
      const jet = Math.min(18, spd * 0.06) + Math.sin(clock * 40) * 3;
      ctx.beginPath();
      ctx.moveTo(-14, -5);
      ctx.lineTo(-14 - jet, 0);
      ctx.lineTo(-14, 5);
      ctx.closePath();
      ctx.fillStyle = "rgba(56, 214, 255, 0.72)";
      ctx.fill();
    }

    // Drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 5, 19, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wheels
    ctx.fillStyle = "#0e1824";
    ctx.strokeStyle = "#8ab4dc";
    ctx.lineWidth = 1.5;
    [
      { x: -10, y: -12 },
      { x: 9, y: -11 },
      { x: -10, y: 12 },
      { x: 9, y: 11 }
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
    ctx.fillStyle = blink ? "#ff5468" : "#f5b942";
    ctx.shadowColor = blink ? "#ff5468" : "#38d6ff";
    ctx.shadowBlur = 12;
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
    drawHazards(level);
    drawTrail();
    drawPantograph(level);
    drawPlayer();
    drawParticles();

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

  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
