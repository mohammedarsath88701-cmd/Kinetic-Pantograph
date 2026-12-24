// ============================================
// KINETIC PANTOGRAPH - Phase 1
// Animated 2D Background & Start Screen Logic
// ============================================

const TOTAL_LEVELS = 3;

const LEVELS = [
  { id: 1, name: "Calibration" },
  { id: 2, name: "Harmonic Ratio" },
  { id: 3, name: "Grand Synthesis" },
];

let selectedLevel = 1;

// DOM Elements
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const startBtn = document.getElementById("startBtn");
const backBtn = document.getElementById("backBtn");
const returnMenuBtn = document.getElementById("returnMenuBtn");
const howToBtn = document.getElementById("howToBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const howToModal = document.getElementById("howToModal");
const hudLevel = document.getElementById("hudLevel");
const placeholderTitle = document.getElementById("placeholderTitle");
const levelCards = document.querySelectorAll(".level-card");

// Level Selection (Strictly 1 to 3)
levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const levelNum = Number(card.dataset.level);
    if (levelNum < 1 || levelNum > TOTAL_LEVELS) return;
    selectedLevel = levelNum;
    levelCards.forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");
  });
});

function showGameScreen() {
  const info = LEVELS[selectedLevel - 1];
  hudLevel.textContent = `${info.id} / ${TOTAL_LEVELS}`;
  placeholderTitle.textContent = `Level ${info.id}: ${info.name}`;
  startScreen.classList.remove("active");
  gameScreen.classList.add("active");
}

function showStartScreen() {
  gameScreen.classList.remove("active");
  startScreen.classList.add("active");
}

startBtn.addEventListener("click", showGameScreen);
backBtn.addEventListener("click", showStartScreen);
returnMenuBtn.addEventListener("click", showStartScreen);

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
// Animated Kinetic Pantograph Canvas
// ============================================
const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let time = 0;
const trail = [];
const MAX_TRAIL = 220;

const particles = Array.from({ length: 36 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 1 + Math.random() * 2,
  speed: 0.00015 + Math.random() * 0.00025,
  alpha: 0.15 + Math.random() * 0.35,
}));

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function drawBlueprintGrid() {
  const step = 48;
  ctx.save();
  ctx.strokeStyle = "rgba(56, 232, 255, 0.06)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Major crosshairs
  ctx.strokeStyle = "rgba(56, 232, 255, 0.12)";
  const major = step * 4;
  for (let x = 0; x <= width; x += major) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += major) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGear(cx, cy, radius, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const a2 = a1 + (0.28 / teeth) * Math.PI * 2;
    const a3 = a1 + (0.5 / teeth) * Math.PI * 2;
    const a4 = a1 + (0.78 / teeth) * Math.PI * 2;
    const rOut = radius + 9;
    const rIn = radius - 3;

    if (i === 0) ctx.moveTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
    ctx.lineTo(Math.cos(a4) * rIn, Math.sin(a4) * rIn);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPantograph() {
  const scale = Math.min(width, height) / 760;
  const anchorX = width * 0.2;
  const anchorY = height * 0.72;

  // Target tracer moves along a smooth Lissajous curve
  const centerX = width * 0.5;
  const centerY = height * 0.5;
  const pX = centerX + Math.sin(time * 0.9) * 140 * scale;
  const pY = centerY + Math.sin(time * 1.8) * 85 * scale;

  // Input driver joint (half-scale mirror from anchor)
  const dX = anchorX + (pX - anchorX) * 0.5;
  const dY = anchorY + (pY - anchorY) * 0.5;

  // Upper elbow joint for parallelogram visual
  const dx = dX - anchorX;
  const dy = dY - anchorY;
  const armLen = Math.hypot(dx, dy) || 1;
  const nx = -dy / armLen;
  const ny = dx / armLen;
  const offset = 52 * scale;

  const jointA = { x: (anchorX + dX) * 0.5 + nx * offset, y: (anchorY + dY) * 0.5 + ny * offset };
  const jointB = { x: (dX + pX) * 0.5 + nx * offset, y: (dY + pY) * 0.5 + ny * offset };

  // Record glowing stylus trail
  trail.push({ x: pX, y: pY });
  if (trail.length > MAX_TRAIL) trail.shift();

  // Draw trail
  if (trail.length > 2) {
    ctx.save();
    for (let i = 1; i < trail.length; i++) {
      const ratio = i / trail.length;
      ctx.strokeStyle = `rgba(56, 232, 255, ${ratio * 0.42})`;
      ctx.lineWidth = 1 + ratio * 2.2;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw linkage bars
  ctx.save();
  ctx.lineCap = "round";

  const drawBar = (a, b, color, widthPx) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = widthPx;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };

  const anchor = { x: anchorX, y: anchorY };
  const driver = { x: dX, y: dY };
  const stylus = { x: pX, y: pY };

  drawBar(anchor, jointA, "rgba(245, 185, 66, 0.35)", 5);
  drawBar(jointA, driver, "rgba(245, 185, 66, 0.35)", 5);
  drawBar(jointA, jointB, "rgba(56, 232, 255, 0.35)", 4);
  drawBar(jointB, stylus, "rgba(56, 232, 255, 0.4)", 4);
  drawBar(driver, jointB, "rgba(245, 185, 66, 0.25)", 3);

  // Joints
  const drawJoint = (pt, r, fill, stroke) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawJoint(anchor, 8, "#0b1f36", "#f5b942");
  drawJoint(jointA, 5.5, "#0b1f36", "#f5b942");
  drawJoint(driver, 6, "#0b1f36", "#38e8ff");
  drawJoint(jointB, 5.5, "#0b1f36", "#38e8ff");

  // Glowing stylus tip
  const glow = ctx.createRadialGradient(pX, pY, 2, pX, pY, 22);
  glow.addColorStop(0, "rgba(56, 232, 255, 0.95)");
  glow.addColorStop(0.5, "rgba(56, 232, 255, 0.25)");
  glow.addColorStop(1, "rgba(56, 232, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pX, pY, 22, 0, Math.PI * 2);
  ctx.fill();
  drawJoint(stylus, 5, "#ffffff", "#38e8ff");

  ctx.restore();
}

function drawParticles() {
  ctx.save();
  for (const p of particles) {
    p.y -= p.speed;
    if (p.y < -0.02) {
      p.y = 1.02;
      p.x = Math.random();
    }
    ctx.fillStyle = `rgba(180, 238, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  drawBlueprintGrid();

  // Subtle decorative gears in corners
  drawGear(width * 0.14, height * 0.22, 62, 16, time * 0.18, "rgba(56, 232, 255, 0.14)");
  drawGear(width * 0.87, height * 0.78, 86, 20, -time * 0.13, "rgba(245, 185, 66, 0.14)");
  drawGear(width * 0.84, height * 0.2, 42, 12, time * 0.26, "rgba(56, 232, 255, 0.1)");

  drawParticles();
  drawPantograph();

  time += 0.014;
  requestAnimationFrame(animate);
}

animate();
