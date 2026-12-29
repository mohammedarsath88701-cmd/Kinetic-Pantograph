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

    // Place handle so pen starts slightly left of the first checkpoint
    const first = level.checkpoints[0];
    const startHandle = computeHandleFromPen(first.x - 55, first.y, level);
    handle.x = clamp(startHandle.x, 150, 560);
    handle.y = clamp(startHandle.y, 120, H - 120);
    pen = computePen(handle.x, handle.y, level);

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

    // Check active checkpoint collision
    const cp = level.checkpoints[nextCheckpoint];
    if (cp && dist(pen.x, pen.y, cp.x, cp.y) <= level.hitRadius + 10) {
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

    // Check hazard collisions
    if (invulnTimer <= 0) {
      for (const h of level.hazards) {
        const hy = h.y + Math.sin(clock * h.speed + h.phase) * h.ampY;
        if (dist(pen.x, pen.y, h.x, hy) <= h.r + 8) {
          lives -= 1;
          invulnTimer = 1.0;
          shakeTime = 0.28;
          spawnParticles(pen.x, pen.y, "#ff5468", 18);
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

  // Rendering helpers
  function drawGrid() {
    ctx.fillStyle = "#071322";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(56, 214, 255, 0.06)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Subtle control zone tint
    ctx.fillStyle = "rgba(245, 185, 66, 0.035)";
    ctx.fillRect(0, 0, 420, H);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.14)";
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(420, 0);
    ctx.lineTo(420, H);
    ctx.stroke();
    ctx.setLineDash([]);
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

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const level = LEVELS[levelIndex];
    drawGrid();
    drawBlueprintPath(level);
    drawHazards(level);
    drawTrail();
    drawPantograph(level);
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
