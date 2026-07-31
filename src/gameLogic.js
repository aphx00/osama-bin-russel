export function createInitialState() {
  return {
    player: {
      x: 200,
      y: 200,
      radius: 12,
      health: 100,
      speed: 220,
      cooldown: 0,
      weaponLevel: 0,
      weaponName: 'Basic Blaster',
      weaponMode: 'basic',
      upgradeFlash: 0,
    },
    bullets: [],
    enemies: [],
    particles: [],
    obstacles: [
      { x: 90, y: 100, width: 70, height: 24, health: 2 },
      { x: 240, y: 160, width: 60, height: 24, health: 2 },
      { x: 120, y: 260, width: 90, height: 24, health: 2 },
      { x: 280, y: 300, width: 70, height: 24, health: 2 },
    ],
    score: 0,
    wave: 1,
    waveTimer: 0,
    gameOver: false,
    started: false,
    cityOffset: 0,
  };
}

export function stepGame(state, input, delta) {
  if (!state.started || state.gameOver) {
    return state;
  }

  state.cityOffset = (state.cityOffset + delta * 70) % 220;

  const player = state.player;
  const moveX = (Number(input.right) - Number(input.left)) * player.speed * delta;
  const moveY = (Number(input.down) - Number(input.up)) * player.speed * delta;

  player.x = Math.max(16, Math.min(384, player.x + moveX));
  player.y = Math.max(16, Math.min(384, player.y + moveY));

  if (player.cooldown > 0) {
    player.cooldown = Math.max(0, player.cooldown - delta);
  }

  if (input.shoot && player.cooldown === 0) {
    const shots = [];
    const mode = player.weaponMode || 'basic';
    const levelBoost = player.weaponLevel >= 3 ? 1 : player.weaponLevel >= 1 ? 0.5 : 0;

    if (mode === 'sniper') {
      shots.push({ x: player.x, y: player.y - 16, radius: 6 + levelBoost, speed: 760 + levelBoost * 40, angle: 0, color: '#f8fafc' });
      player.cooldown = 0.45 - Math.min(levelBoost * 0.08, 0.12);
    } else if (mode === 'automatic') {
      shots.push({ x: player.x - 3, y: player.y - 12, radius: 3 + levelBoost, speed: 420 + levelBoost * 20, angle: -0.04, color: '#7dd3fc' });
      shots.push({ x: player.x + 3, y: player.y - 12, radius: 3 + levelBoost, speed: 420 + levelBoost * 20, angle: 0.04, color: '#7dd3fc' });
      player.cooldown = 0.08;
    } else if (mode === 'spread') {
      shots.push({ x: player.x - 8, y: player.y - 14, radius: 4, speed: 400 + levelBoost * 25, angle: -0.15, color: '#ffd166' });
      shots.push({ x: player.x, y: player.y - 14, radius: 4, speed: 430 + levelBoost * 25, angle: 0, color: '#ffffff' });
      shots.push({ x: player.x + 8, y: player.y - 14, radius: 4, speed: 400 + levelBoost * 25, angle: 0.15, color: '#ffd166' });
      if (player.weaponLevel >= 2) {
        shots.push({ x: player.x - 4, y: player.y - 10, radius: 3.5, speed: 440 + levelBoost * 20, angle: -0.07, color: '#f59e0b' });
        shots.push({ x: player.x + 4, y: player.y - 10, radius: 3.5, speed: 440 + levelBoost * 20, angle: 0.07, color: '#f59e0b' });
      }
      player.cooldown = 0.16;
    } else {
      shots.push({ x: player.x, y: player.y - 14, radius: 4, speed: 400, angle: 0, color: '#ffd166' });
      player.cooldown = 0.2;
    }
    state.bullets.push(...shots);
  }

  const nextBullets = [];
  const obstacleHits = new Set();
  for (const bullet of state.bullets) {
    bullet.y -= bullet.speed * delta;
    bullet.x += Math.sin(bullet.angle || 0) * bullet.speed * delta * 0.35;
    let blocked = false;
    for (const obstacle of state.obstacles) {
      if (bullet.x > obstacle.x && bullet.x < obstacle.x + obstacle.width && bullet.y > obstacle.y && bullet.y < obstacle.y + obstacle.height) {
        blocked = true;
        obstacleHits.add(bullet);
        obstacle.health = Math.max(0, obstacle.health - 1);
        break;
      }
    }
    if (!blocked && bullet.y > -20) {
      nextBullets.push(bullet);
    }
  }
  state.bullets = nextBullets;

  const nextObstacles = [];
  for (const obstacle of state.obstacles) {
    if (obstacle.health > 0) {
      nextObstacles.push(obstacle);
    }
  }
  state.obstacles = nextObstacles;

  state.waveTimer += delta;
  const targetCount = Math.min(10 + state.wave * 2, 24);
  const spawnRate = 0.75 - Math.min(state.wave * 0.05, 0.35);
  if (state.enemies.length < targetCount && state.waveTimer > spawnRate) {
    state.waveTimer = 0;
    state.enemies.push({
      x: Math.random() * 360 + 20,
      y: -20,
      radius: 10 + Math.floor(Math.random() * 8),
      speed: 90 + Math.random() * 60 + state.wave * 10,
      health: 1,
    });
  }

  const nextEnemies = [];
  for (const enemy of state.enemies) {
    enemy.y += enemy.speed * delta;
    let blocked = false;
    for (const obstacle of state.obstacles) {
      if (enemy.x > obstacle.x && enemy.x < obstacle.x + obstacle.width && enemy.y > obstacle.y && enemy.y < obstacle.y + obstacle.height) {
        blocked = true;
        break;
      }
    }
    if (!blocked && enemy.y < 420) {
      nextEnemies.push(enemy);
    }
  }
  state.enemies = nextEnemies;

  const survivors = [];
  for (const enemy of state.enemies) {
    let hit = false;
    for (const bullet of state.bullets) {
      const dx = enemy.x - bullet.x;
      const dy = enemy.y - bullet.y;
      if (Math.hypot(dx, dy) < enemy.radius + bullet.radius) {
        hit = true;
        break;
      }
    }
    if (!hit) {
      survivors.push(enemy);
    } else {
      state.score += 100;
      state.particles.push({ x: enemy.x, y: enemy.y, life: 0.25, color: '#fbbf24' });
    }
  }
  state.enemies = survivors;

  for (const enemy of state.enemies) {
    if (Math.hypot(enemy.x - player.x, enemy.y - player.y) < enemy.radius + player.radius) {
      player.health -= 20;
      enemy.health = 0;
      state.particles.push({ x: player.x, y: player.y, life: 0.2, color: '#f87171' });
    }
  }
  state.enemies = state.enemies.filter((enemy) => enemy.health !== 0);

  state.particles = state.particles.filter((p) => {
    p.life -= delta;
    return p.life > 0;
  });

  if (player.health <= 0) {
    state.gameOver = true;
    return state;
  }

  if (state.score >= 500 && player.weaponLevel === 0) {
    player.weaponLevel = 1;
    player.upgradeFlash = 0.35;
  }

  if (state.score >= 1000 && player.weaponLevel === 1) {
    player.weaponLevel = 2;
    player.upgradeFlash = 0.45;
  }

  if (state.score >= 1800 && player.weaponLevel === 2) {
    player.weaponLevel = 3;
    player.upgradeFlash = 0.5;
  }

  if (state.score >= 2800 && player.weaponLevel === 3) {
    player.weaponLevel = 4;
    player.upgradeFlash = 0.6;
  }

  if (state.enemies.length === 0 && state.score >= state.wave * 500) {
    state.wave += 1;
    state.waveTimer = 0;
  }

  if (player.upgradeFlash > 0) {
    player.upgradeFlash = Math.max(0, player.upgradeFlash - delta);
  }

  return state;
}
