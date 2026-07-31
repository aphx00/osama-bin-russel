import { createInitialState, stepGame } from './gameLogic.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');

const state = createInitialState();
const keys = { left: false, right: false, up: false, down: false, shoot: false };
const weaponButtons = Array.from(document.querySelectorAll('.weapon-btn'));
const waveEl = document.getElementById('wave');
const loadoutEl = document.getElementById('loadout');

function updateWeaponButtons(activeMode) {
  weaponButtons.forEach((button) => {
    const isActive = button.dataset.weapon === activeMode;
    button.classList.toggle('active', isActive);
  });
}

window.addEventListener('keydown', (event) => {
  if (!state.started) {
    state.started = true;
  }
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = true;
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = true;
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.down = true;
  if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.up = true;
  if (event.key === ' ') keys.shoot = true;
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = false;
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = false;
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.down = false;
  if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.up = false;
  if (event.key === ' ') keys.shoot = false;
});

weaponButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.player.weaponMode = button.dataset.weapon;
    state.player.weaponName = button.dataset.label;
    updateWeaponButtons(state.player.weaponMode);
  });
});

updateWeaponButtons(state.player.weaponMode);

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#8fd3ff');
  gradient.addColorStop(0.35, '#f8fcff');
  gradient.addColorStop(1, '#4d6b83');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawClouds();
  drawAlpineScene();
  drawFog();
}

function drawClouds() {
  const t = state.cityOffset * 0.02;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 5; i += 1) {
    const x = (i * 85 + t * 20) % 430 - 40;
    const y = 35 + i * 24;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.arc(x + 18, y - 8, 18, 0, Math.PI * 2);
    ctx.arc(x + 36, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFog() {
  ctx.save();
  const fogGradient = ctx.createLinearGradient(0, 180, 0, 320);
  fogGradient.addColorStop(0, 'rgba(255,255,255,0.0)');
  fogGradient.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  fogGradient.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = fogGradient;
  ctx.fillRect(0, 160, 400, 140);
  ctx.restore();
}

function drawAlpineScene() {
  const horizon = 140;
  ctx.save();

  ctx.fillStyle = '#eaf7ff';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(80, 90);
  ctx.lineTo(140, 120);
  ctx.lineTo(210, 70);
  ctx.lineTo(285, 115);
  ctx.lineTo(360, 92);
  ctx.lineTo(400, horizon);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6c8698';
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.lineTo(55, 128);
  ctx.lineTo(95, 165);
  ctx.lineTo(140, 112);
  ctx.lineTo(205, 180);
  ctx.lineTo(270, 122);
  ctx.lineTo(320, 168);
  ctx.lineTo(400, 150);
  ctx.lineTo(400, 400);
  ctx.lineTo(0, 400);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5e7484';
  ctx.beginPath();
  ctx.moveTo(0, 220);
  ctx.lineTo(70, 160);
  ctx.lineTo(125, 212);
  ctx.lineTo(175, 152);
  ctx.lineTo(240, 224);
  ctx.lineTo(310, 168);
  ctx.lineTo(400, 238);
  ctx.lineTo(400, 400);
  ctx.lineTo(0, 400);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d7eefc';
  ctx.beginPath();
  ctx.moveTo(20, 270);
  ctx.lineTo(70, 210);
  ctx.lineTo(120, 270);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(170, 280);
  ctx.lineTo(230, 190);
  ctx.lineTo(290, 280);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(150, 285);
  ctx.lineTo(178, 248);
  ctx.lineTo(205, 285);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8fb5c8';
  ctx.fillRect(0, 320, 400, 80);
  ctx.restore();
}

function drawPlayer() {
  const p = state.player;
  const pulse = p.upgradeFlash > 0 ? 1 + Math.sin(Date.now() / 80) * 0.15 : 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(pulse, pulse);

  ctx.fillStyle = '#d6dbe2';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(10, -8);
  ctx.lineTo(16, -3);
  ctx.lineTo(10, 0);
  ctx.lineTo(6, 4);
  ctx.lineTo(2, 9);
  ctx.lineTo(0, 6);
  ctx.lineTo(-2, 9);
  ctx.lineTo(-6, 4);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-16, -3);
  ctx.lineTo(-10, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b95a3';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(8, -3);
  ctx.lineTo(4, 2);
  ctx.lineTo(0, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-8, -3);
  ctx.lineTo(-4, 2);
  ctx.lineTo(0, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5b6472';
  ctx.fillRect(-3, -4, 6, 5);
  ctx.fillRect(-7, -2, 14, 2);

  ctx.fillStyle = '#111827';
  ctx.fillRect(-1, 0, 2, 8);
  ctx.fillRect(-8, -1, 4, 2);
  ctx.fillRect(4, -1, 4, 2);

  ctx.fillStyle = '#7ef7ff';
  ctx.beginPath();
  ctx.arc(0, 7, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBullets() {
  for (const bullet of state.bullets) {
    ctx.fillStyle = bullet.color || '#ffd166';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEnemies() {
  for (const enemy of state.enemies) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.fillStyle = '#4a6b4a';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(8, -6);
    ctx.lineTo(13, -2);
    ctx.lineTo(8, 2);
    ctx.lineTo(4, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-4, 8);
    ctx.lineTo(-8, 2);
    ctx.lineTo(-13, -2);
    ctx.lineTo(-8, -6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2d4a2d';
    ctx.fillRect(-2, -3, 4, 5);
    ctx.fillRect(-10, -2, 4, 2);
    ctx.fillRect(6, -2, 4, 2);

    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-4, -8, 8, 3);
    ctx.restore();
  }
}

function drawHud() {
  scoreEl.textContent = `Score: ${state.score}`;
  waveEl.textContent = `Wave: ${state.wave}`;
  loadoutEl.textContent = `Loadout: ${state.player.weaponName}`;
  statusEl.textContent = state.gameOver ? 'Game Over' : `Status: ${state.player.weaponMode === 'spread' ? 'Spread' : state.player.weaponMode === 'sniper' ? 'Sniper' : state.player.weaponMode === 'automatic' ? 'Automatic' : 'Basic'} ready`;
}

function drawHealthBar() {
  ctx.save();
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(20, 20, 120, 12);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(20, 20, Math.max(0, state.player.health / 100 * 120), 12);
  ctx.restore();
}

function drawOverlay() {
  if (!state.started) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Star Defender', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '14px Arial';
    ctx.fillText('Press any key to start', canvas.width / 2, canvas.height / 2 + 12);
    ctx.textAlign = 'left';
  }

  if (state.gameOver) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '14px Arial';
    ctx.fillText(`Final Score: ${state.score}`, canvas.width / 2, canvas.height / 2 + 16);
    ctx.textAlign = 'left';
  }
}

function drawParticles() {
  for (const particle of state.particles) {
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 2 + particle.life * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function frame(time) {
  if (!state.lastTime) state.lastTime = time;
  const delta = Math.min(0.032, (time - state.lastTime) / 1000);
  state.lastTime = time;

  stepGame(state, keys, delta);
  drawBackground();
  drawEnemies();
  drawBullets();
  drawParticles();
  drawPlayer();
  drawHealthBar();
  drawHud();
  drawOverlay();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
