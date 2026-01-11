const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
window.addEventListener("resize", resize);

const center = { x: canvas.width / 2, y: canvas.height / 2 };
let time = 0;

/* ======================
   🎬 SCENE
====================== */
let scene = "PORTAL"; // PORTAL | WORLD

/* ======================
   🌠 STARFIELD
====================== */
class Star {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.z = Math.random() * canvas.width;
  }
  update() {
    this.z -= 4;
    if (this.z < 1) this.reset();
  }
  draw() {
    const sx = (this.x - center.x) * (canvas.width / this.z) + center.x;
    const sy = (this.y - center.y) * (canvas.width / this.z) + center.y;
    const r = (1 - this.z / canvas.width) * 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }
}
const stars = Array.from({ length: 300 }, () => new Star());

/* ======================
   🌫️ NEBULA
====================== */
function drawNebula() {
  const g = ctx.createRadialGradient(
    center.x, center.y, 100,
    center.x, center.y, canvas.width * 0.6
  );
  g.addColorStop(0, "rgba(168,85,247,0.15)");
  g.addColorStop(0.5, "rgba(56,189,248,0.08)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/* ======================
   🧠 PORTAL AI
====================== */
const AI = { energy: 0 };
let enteringPortal = false;
let cameraZoom = 1;
let flash = 0;

canvas.addEventListener("click", () => {
  if (scene === "PORTAL" && !enteringPortal) {
    enteringPortal = true;
    AI.energy = 1;
  }
});

/* ======================
   🌀 PORTAL PARTICLES
====================== */
class Particle {
  constructor() { this.reset(); }
  reset() {
    this.angle = Math.random() * Math.PI * 2;
    this.radius = Math.random() * 600 + 200;
    this.speed = Math.random() * 0.01 + 0.01;
  }
  update() {
    this.angle += this.speed;
    this.radius -= enteringPortal ? 16 : 4;
    if (this.radius < 20) this.reset();
  }
  draw() {
    const x = center.x + Math.cos(this.angle) * this.radius;
    const y = center.y + Math.sin(this.angle) * this.radius;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
  }
}
const particles = Array.from({ length: 260 }, () => new Particle());

/* ======================
   🕳️ PORTAL DRAW
====================== */
function drawPortal() {
  const pulse = Math.sin(time * 0.1) * 20;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.scale(cameraZoom, cameraZoom);
  ctx.beginPath();
  ctx.arc(0, 0, 140 + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#07010e";
  ctx.lineWidth = 16;
  ctx.shadowBlur = 100;
  ctx.shadowColor = "#0d0118";
  ctx.stroke();
  ctx.restore();
}

/* ======================
   🌍 COSMIC WORLD ORBS
====================== */
class Orb {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.r = Math.random() * 30 + 10;
    this.speed = Math.random() * 0.4 + 0.2;
  }
  update() {
    this.y -= this.speed;
    this.x += Math.sin(time * 0.01) * 0.3;
    if (this.y < -this.r) this.y = canvas.height + this.r;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(85, 161, 247, 0.6)";
    ctx.shadowBlur = 40;
    ctx.shadowColor = "rgba(85, 161, 247, 0.6)";
    ctx.fill();
  }
}
const orbs = Array.from({ length: 70 }, () => new Orb());

/* ======================
   🎥 LOOP
====================== */
function animate() {
  time++;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawNebula();

  if (scene === "PORTAL") {
    stars.forEach(s => { s.update(); s.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    drawPortal();

    if (enteringPortal) {
      cameraZoom += 0.02;
      flash += 0.03;
      if (cameraZoom > 3) {
        scene = "WORLD";
        flash = 1;
      }
    }
  }

  if (scene === "WORLD") {
    stars.forEach(s => { s.update(); s.draw(); });
    orbs.forEach(o => { o.update(); o.draw(); });
  }

  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flash})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    flash -= 0.04;
  }

  requestAnimationFrame(animate);
}
animate();
