const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const heartsEl = document.getElementById("hearts-container");
const enemiesEl = document.getElementById("enemies-count");
const stageEl = document.getElementById("stage-num");
const timeEl = document.getElementById("time-count");

const GRID_SIZE = 20;
const TILE_SIZE = 32;
const SURVIVAL_TIME = 120;

const TILE = {
  EMPTY: 0,
  BRICK: 1,
  STEEL: 2,
  BASE: 3,
  BASE_DESTROYED: 4
};

const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };
const STATE = { MENU: 0, PLAYING: 1, PAUSED: 2, GAMEOVER: 3, VICTORY: 4 };

let currentState = STATE.MENU;
let selectedMapIndex = 0;
let timeRemaining = SURVIVAL_TIME;
let survivalTimer = null;

// Player starting position (Grid: Col 6, Row 18 -> X: 192, Y: 576)
const PLAYER_SPAWN_X = 194;
const PLAYER_SPAWN_Y = 578;

// Grid-aligned enemy spawn points
const SPAWN_POINTS = [
  { x: 34, y: 34 },    // Top-Left
  { x: 290, y: 34 },   // Top-Center
  { x: 578, y: 34 },   // Top-Right
  { x: 34, y: 290 },   // Mid-Left
  { x: 578, y: 290 },  // Mid-Right
  { x: 290, y: 162 }   // Upper-Center
];

// Expanded Maps (20x20) with completely clear player spawn zone (Cols 5-7, Rows 18-19)
const MAPS = [
  {
    name: "1. Classic Arena",
    data: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0],
      [0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0],
      [0,1,1,0,0,1,1,0,2,2,2,2,0,1,1,0,0,1,1,0],
      [0,1,1,0,0,1,1,0,2,2,2,2,0,1,1,0,0,1,1,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,2,2,0,0,1,1,0,1,1,1,1,0,1,1,0,0,2,2,0],
      [0,2,2,0,0,1,1,0,1,1,1,1,0,1,1,0,0,2,2,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,2,2,0,0,1,1,1,1,0,0,2,2,0,0,0,0],
      [0,0,0,0,2,2,0,0,1,1,1,1,0,0,2,2,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,0,0,1,1,0,2,2,2,2,0,1,1,0,0,1,1,0],
      [0,1,1,0,0,1,1,0,2,2,2,2,0,1,1,0,0,1,1,0],
      [0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0],
      [0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,1,0],
      [0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0]
    ]
  },
  {
    name: "2. Iron Fortress",
    data: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0],
      [0,2,2,0,0,1,1,1,0,0,0,0,1,1,1,0,0,2,2,0],
      [0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,0],
      [1,1,1,1,0,0,0,0,2,2,2,2,0,0,0,0,1,1,1,1],
      [0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0],
      [0,2,2,0,0,1,2,2,2,2,2,2,1,0,0,0,2,2,0,0],
      [0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0],
      [0,0,0,0,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0],
      [0,0,0,0,1,2,2,0,0,0,0,0,0,2,2,1,0,0,0,0],
      [0,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0],
      [0,1,1,1,0,0,1,1,1,1,1,1,1,1,0,0,1,1,1,0],
      [0,1,1,1,0,0,2,2,2,2,2,2,2,2,0,0,1,1,1,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0],
      [0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,1,0],
      [0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0]
    ]
  },
  {
    name: "3. Brick Labyrinth",
    data: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,0,0,0,0,1,1,1,1,0,0,0,0],
      [0,1,1,0,1,0,0,1,0,1,1,0,1,0,0,1,0,1,1,0],
      [0,1,1,0,1,0,0,1,0,1,1,0,1,0,0,1,0,1,1,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [1,1,1,1,0,2,2,2,1,1,1,1,2,2,2,0,1,1,1,1],
      [0,0,0,0,0,2,0,0,0,0,0,0,0,0,2,0,0,0,0,0],
      [0,2,2,2,0,2,0,1,1,2,2,1,1,0,2,0,2,2,2,0],
      [0,2,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,2,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,1,1,0,1,1,1,0,0,1,1,1,0,1,1,1,1,0],
      [0,1,0,0,1,0,1,0,0,0,0,0,0,1,0,1,0,0,1,0],
      [0,1,0,0,1,0,1,0,2,2,2,2,0,1,0,1,0,0,1,0],
      [0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0],
      [1,1,1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,1,1],
      [0,0,0,0,0,1,1,0,0,0,0,0,0,1,1,0,0,0,0,0],
      [0,1,1,1,0,0,0,0,1,1,1,1,0,0,0,0,1,1,1,0],
      [0,1,1,1,0,0,0,0,1,1,1,1,0,0,0,0,1,1,1,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0]
    ]
  },
  {
    name: "4. Steel Corridors",
    data: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,2,0,2,0,0,0,0,0,2,0,2,0,0,0,0,0],
      [0,2,2,0,2,0,2,0,1,1,1,1,2,0,2,0,2,2,0,0],
      [0,2,2,0,0,0,0,0,1,1,1,1,0,0,0,0,2,2,0,0],
      [0,0,0,0,2,2,2,0,0,0,0,0,2,2,2,0,0,0,0,0],
      [1,1,1,0,2,0,2,0,1,1,1,1,2,0,2,0,1,1,1,0],
      [0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0],
      [0,2,2,2,2,0,2,2,2,0,0,2,2,2,0,2,2,2,2,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,1,0,2,2,1,1,0,0,1,1,2,2,0,1,1,1,0],
      [0,1,1,1,0,2,2,1,1,0,0,1,1,2,2,0,1,1,1,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [2,2,0,0,1,1,1,1,2,2,2,2,1,1,1,1,0,0,2,2],
      [2,2,0,0,1,1,1,1,2,2,2,2,1,1,1,1,0,0,2,2],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,1,0],
      [0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,1,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0]
    ]
  },
  {
    name: "5. Dangerous Crossroads",
    data: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,1,1,1,0,0,2,2,0,0,2,2,0,0,1,1,1,0,0],
      [0,0,1,1,1,0,0,2,2,0,0,2,2,0,0,1,1,1,0,0],
      [0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0],
      [0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0],
      [0,2,2,0,0,0,1,1,1,1,1,1,1,1,0,0,0,2,2,0],
      [0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0],
      [0,0,0,0,2,2,0,0,2,2,2,2,0,0,2,2,0,0,0,0],
      [0,0,0,0,2,2,0,0,2,2,2,2,0,0,2,2,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0],
      [0,2,2,0,0,0,1,1,1,1,1,1,1,1,0,0,0,2,2,0],
      [0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0],
      [0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0],
      [0,0,1,1,1,0,0,2,2,1,1,2,2,0,0,1,1,1,0,0],
      [0,0,1,1,1,0,0,2,2,1,1,2,2,0,0,1,1,1,0,0],
      [0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0]
    ]
  }
];

let map = [];
let player;
let enemies = [];
let bullets = [];
let explosions = [];
let totalEnemiesRemaining = 20;
let maxEnemiesOnScreen = 5;

let lastEnemySpawnTime = 0;
const ENEMY_SPAWN_COOLDOWN = 2500;
const PLAYER_FIRE_COOLDOWN = 300;
const ENEMY_FIRE_COOLDOWN = 1100;

// Collision Helpers
const isColliding = (a, b) => (
  a.x < b.x + b.width &&
  a.x + a.width > b.x &&
  a.y < b.y + b.height &&
  a.y + a.height > b.y
);

const isTileSolid = (r, c) => map[r] && (map[r][c] === TILE.BRICK || map[r][c] === TILE.STEEL || map[r][c] === TILE.BASE);

function isSpawnAreaClear(x, y, w = 28, h = 28) {
  const startCol = Math.floor(x / TILE_SIZE);
  const endCol = Math.floor((x + w - 1) / TILE_SIZE);
  const startRow = Math.floor(y / TILE_SIZE);
  const endRow = Math.floor((y + h - 1) / TILE_SIZE);

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (isTileSolid(r, c)) return false;
    }
  }
  return true;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function drawTexture(type, x, y) {
  if (type === TILE.BRICK) {
    ctx.fillStyle = "#a83800";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#000000";
    ctx.fillRect(x, y + 15, TILE_SIZE, 2);
    ctx.fillRect(x, y + 31, TILE_SIZE, 1);
    ctx.fillRect(x + 15, y, 2, 15);
    ctx.fillRect(x + 7, y + 16, 2, 16);
    ctx.fillRect(x + 23, y + 16, 2, 16);
  } else if (type === TILE.STEEL) {
    ctx.fillStyle = "#666666";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 2);
    ctx.fillRect(x + 2, y + 2, 2, TILE_SIZE - 4);
    ctx.fillStyle = "#333333";
    ctx.fillRect(x + 2, y + TILE_SIZE - 4, TILE_SIZE - 4, 2);
    ctx.fillRect(x + TILE_SIZE - 4, y + 2, 2, TILE_SIZE - 4);
    ctx.fillStyle = "#aaaaaa";
    ctx.fillRect(x + 8, y + 8, 16, 16);
  } else if (type === TILE.BASE) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#f8d800";
    ctx.fillRect(x + 8, y + 4, 16, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 12, y + 8, 8, 8);
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(x + 14, y + 10, 4, 4);
  } else if (type === TILE.BASE_DESTROYED) {
    ctx.fillStyle = "#222222";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = "#888888";
    ctx.font = "20px monospace";
    ctx.fillText("💀", x + 4, y + 24);
  }
}

class Tank {
  constructor(x, y, color, isPlayer = false) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.color = color;
    this.dir = DIR.UP;
    this.speed = isPlayer ? 2.4 : 1.3;
    this.isPlayer = isPlayer;
    this.lastShotTime = 0;
    this.lives = isPlayer ? 3 : 1;
  }

  getBounds(nx = this.x, ny = this.y) {
    return { x: nx, y: ny, width: this.width, height: this.height };
  }

  canMove(nx, ny) {
    if (nx < 0 || nx + this.width > canvas.width || ny < 0 || ny + this.height > canvas.height) {
      return false;
    }

    const box = this.getBounds(nx, ny);
    if (!isSpawnAreaClear(nx, ny, this.width, this.height)) return false;

    if (this.isPlayer) {
      for (let enemy of enemies) {
        if (isColliding(box, enemy)) return false;
      }
    } else {
      if (player && isColliding(box, player)) return false;
      for (let other of enemies) {
        if (other !== this && isColliding(box, other)) return false;
      }
    }

    return true;
  }

  shoot(currentTime) {
    const cooldown = this.isPlayer ? PLAYER_FIRE_COOLDOWN : ENEMY_FIRE_COOLDOWN;
    if (currentTime - this.lastShotTime < cooldown) return;

    let bx = this.x + this.width / 2 - 3;
    let by = this.y + this.height / 2 - 3;
    let vx = 0, vy = 0;

    if (this.dir === DIR.UP) { vy = -6.5; by = this.y - 6; }
    else if (this.dir === DIR.DOWN) { vy = 6.5; by = this.y + this.height; }
    else if (this.dir === DIR.LEFT) { vx = -6.5; bx = this.x - 6; }
    else if (this.dir === DIR.RIGHT) { vx = 6.5; bx = this.x + this.width; }

    bullets.push(new Bullet(bx, by, vx, vy, this.isPlayer));
    this.lastShotTime = currentTime;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

    let angle = 0;
    if (this.dir === DIR.RIGHT) angle = Math.PI / 2;
    if (this.dir === DIR.DOWN) angle = Math.PI;
    if (this.dir === DIR.LEFT) angle = -Math.PI / 2;
    ctx.rotate(angle);

    ctx.fillStyle = this.color;
    ctx.fillRect(-12, -12, 24, 24);

    ctx.fillStyle = "#222222";
    ctx.fillRect(-14, -14, 5, 28);
    ctx.fillRect(9, -14, 5, 28);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-14, -10, 5, 2);
    ctx.fillRect(-14, 0, 5, 2);
    ctx.fillRect(-14, 10, 5, 2);
    ctx.fillRect(9, -10, 5, 2);
    ctx.fillRect(9, 0, 5, 2);
    ctx.fillRect(9, 10, 5, 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-3, -16, 6, 14);
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

class Bullet {
  constructor(x, y, vx, vy, fromPlayer) {
    this.x = x;
    this.y = y;
    this.width = 6;
    this.height = 6;
    this.vx = vx;
    this.vy = vy;
    this.fromPlayer = fromPlayer;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
      return true;
    }

    const col = Math.floor((this.x + this.width / 2) / TILE_SIZE);
    const row = Math.floor((this.y + this.height / 2) / TILE_SIZE);

    if (map[row] && map[row][col] !== TILE.EMPTY) {
      const tile = map[row][col];
      if (tile === TILE.BRICK) {
        map[row][col] = TILE.EMPTY;
        explosions.push(new Explosion(this.x, this.y, 10));
        return true;
      }
      if (tile === TILE.STEEL) {
        explosions.push(new Explosion(this.x, this.y, 8));
        return true;
      }
      if (tile === TILE.BASE) {
        for (let r = 18; r <= 19; r++) {
          for (let c = 9; c <= 10; c++) {
            if (map[r] && map[r][c] === TILE.BASE) map[r][c] = TILE.BASE_DESTROYED;
          }
        }
        endGame(false);
        explosions.push(new Explosion(this.x, this.y, 35));
        return true;
      }
    }

    if (!this.fromPlayer && player && isColliding(this, player)) {
      player.lives--;
      explosions.push(new Explosion(player.x, player.y, 25));
      updateHeartsHUD();
      if (player.lives <= 0) {
        endGame(false);
      } else {
        player.x = PLAYER_SPAWN_X;
        player.y = PLAYER_SPAWN_Y;
        player.dir = DIR.UP;
      }
      return true;
    }

    if (this.fromPlayer) {
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (isColliding(this, enemies[i])) {
          explosions.push(new Explosion(enemies[i].x, enemies[i].y, 25));
          enemies.splice(i, 1);
          totalEnemiesRemaining--;
          enemiesEl.textContent = totalEnemiesRemaining;
          if (totalEnemiesRemaining <= 0 && enemies.length === 0) {
            endGame(true);
          }
          return true;
        }
      }
    }

    return false;
  }

  draw() {
    ctx.fillStyle = this.fromPlayer ? "#ffff00" : "#ff3333";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}

class Explosion {
  constructor(x, y, maxR) {
    this.x = x;
    this.y = y;
    this.r = 2;
    this.maxR = maxR;
  }

  update() {
    this.r += 2.5;
    return this.r > this.maxR;
  }

  draw() {
    ctx.fillStyle = "#ff6600";
    ctx.beginPath();
    ctx.arc(this.x + 4, this.y + 4, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffff00";
    ctx.beginPath();
    ctx.arc(this.x + 4, this.y + 4, this.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

const updateHeartsHUD = () => {
  let heartsStr = "";
  for (let i = 0; i < player.lives; i++) heartsStr += "❤️";
  heartsEl.textContent = heartsStr || "💀";
};

const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if (currentState === STATE.MENU) {
    if (e.code === "KeyW" || e.code === "ArrowUp") {
      selectedMapIndex = (selectedMapIndex - 1 + MAPS.length) % MAPS.length;
    }
    if (e.code === "KeyS" || e.code === "ArrowDown") {
      selectedMapIndex = (selectedMapIndex + 1) % MAPS.length;
    }
    if (e.code === "Space" || e.code === "Enter" || e.code === "KeyJ") {
      startGame();
    }
  } else if (currentState === STATE.PLAYING || currentState === STATE.PAUSED) {
    if (e.code === "KeyP" || e.code === "Pause") {
      togglePause();
    }
    if (e.code === "KeyR" || e.code === "Escape") {
      clearInterval(survivalTimer);
      currentState = STATE.MENU;
    }
  } else {
    if (e.code === "KeyR" || e.code === "Escape") {
      clearInterval(survivalTimer);
      currentState = STATE.MENU;
    }
  }
});

window.addEventListener("keyup", (e) => { keys[e.code] = false; });

function togglePause() {
  if (currentState === STATE.PLAYING) {
    currentState = STATE.PAUSED;
  } else if (currentState === STATE.PAUSED) {
    currentState = STATE.PLAYING;
  }
}

function handlePlayerInput(now) {
  if (!player || currentState !== STATE.PLAYING) return;

  let nx = player.x;
  let ny = player.y;

  if (keys["KeyW"] || keys["ArrowUp"]) {
    player.dir = DIR.UP;
    ny -= player.speed;
  } else if (keys["KeyS"] || keys["ArrowDown"]) {
    player.dir = DIR.DOWN;
    ny += player.speed;
  } else if (keys["KeyA"] || keys["ArrowLeft"]) {
    player.dir = DIR.LEFT;
    nx -= player.speed;
  } else if (keys["KeyD"] || keys["ArrowRight"]) {
    player.dir = DIR.RIGHT;
    nx += player.speed;
  }

  if (player.canMove(nx, ny)) {
    player.x = nx;
    player.y = ny;
  }

  if (keys["KeyJ"] || keys["Space"]) {
    player.shoot(now);
  }
}

function updateEnemies(now) {
  if (
    now - lastEnemySpawnTime > ENEMY_SPAWN_COOLDOWN &&
    enemies.length < maxEnemiesOnScreen &&
    totalEnemiesRemaining > enemies.length
  ) {
    const spot = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
    
    if (isSpawnAreaClear(spot.x, spot.y)) {
      lastEnemySpawnTime = now;
      const newEnemy = new Tank(spot.x, spot.y, "#5577ff", false);
      newEnemy.dir = DIR.DOWN;
      enemies.push(newEnemy);
    }
  }

  const baseTargetX = 288;
  const baseTargetY = 576;

  for (let enemy of enemies) {
    let nx = enemy.x;
    let ny = enemy.y;

    if (Math.random() < 0.04) {
      const dx = baseTargetX - enemy.x;
      const dy = baseTargetY - enemy.y;

      if (Math.abs(dy) > Math.abs(dx) && dy > 0) {
        enemy.dir = DIR.DOWN;
      } else if (dx > 0) {
        enemy.dir = DIR.RIGHT;
      } else {
        enemy.dir = DIR.LEFT;
      }
    }

    if (enemy.dir === DIR.UP) ny -= enemy.speed;
    if (enemy.dir === DIR.DOWN) ny += enemy.speed;
    if (enemy.dir === DIR.LEFT) nx -= enemy.speed;
    if (enemy.dir === DIR.RIGHT) nx += enemy.speed;

    if (enemy.canMove(nx, ny)) {
      enemy.x = nx;
      enemy.y = ny;
    } else {
      enemy.dir = Math.floor(Math.random() * 4);
    }

    enemy.shoot(now);
  }
}

function drawMap() {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const type = map[r][c];
      if (type !== TILE.EMPTY) {
        drawTexture(type, c * TILE_SIZE, r * TILE_SIZE);
      }
    }
  }
}

function startGame() {
  map = JSON.parse(JSON.stringify(MAPS[selectedMapIndex].data));
  player = new Tank(PLAYER_SPAWN_X, PLAYER_SPAWN_Y, "#00cc44", true);
  enemies = [];
  bullets = [];
  explosions = [];
  totalEnemiesRemaining = 20;
  timeRemaining = SURVIVAL_TIME;
  lastEnemySpawnTime = performance.now();
  currentState = STATE.PLAYING;

  updateHeartsHUD();
  enemiesEl.textContent = totalEnemiesRemaining;
  stageEl.textContent = selectedMapIndex + 1;
  timeEl.textContent = formatTime(timeRemaining);

  clearInterval(survivalTimer);
  survivalTimer = setInterval(() => {
    if (currentState === STATE.PLAYING) {
      timeRemaining--;
      timeEl.textContent = formatTime(timeRemaining);
      if (timeRemaining <= 0) {
        endGame(true);
      }
    }
  }, 1000);
}

function endGame(isVictory) {
  clearInterval(survivalTimer);
  currentState = isVictory ? STATE.VICTORY : STATE.GAMEOVER;
}

function renderMainMenu() {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.font = "bold 36px 'Courier New'";
  ctx.fillStyle = "#ff2222";
  ctx.fillText("DENDY TANKZ SURVIVAL", canvas.width / 2, 80);

  ctx.font = "16px 'Courier New'";
  ctx.fillStyle = "#ffff00";
  ctx.fillText("SELECT MAP & SURVIVE FOR 2 MINUTES", canvas.width / 2, 120);

  const startY = 170;
  MAPS.forEach((m, idx) => {
    const y = startY + idx * 45;
    if (idx === selectedMapIndex) {
      ctx.fillStyle = "#00ff00";
      ctx.fillText(`➔  ${m.name}  ⬅`, canvas.width / 2, y);
    } else {
      ctx.fillStyle = "#aaaaaa";
      ctx.fillText(m.name, canvas.width / 2, y);
    }
  });

  ctx.font = "14px 'Courier New'";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Controls: WASD/Arrows to Move | Space/J to Shoot", canvas.width / 2, 530);
  ctx.fillText("Press P to Pause Game", canvas.width / 2, 555);
  ctx.fillStyle = "#f8d800";
  ctx.fillText("Press SPACE / ENTER to Start Game", canvas.width / 2, 590);
}

const updateEntities = (arr) => {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].update()) arr.splice(i, 1);
  }
};

function gameLoop(now) {
  if (currentState === STATE.MENU) {
    renderMainMenu();
  } else {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (currentState === STATE.PLAYING) {
      handlePlayerInput(now);
      updateEnemies(now);
      updateEntities(bullets);
      updateEntities(explosions);
    }

    drawMap();
    if (player) player.draw();
    enemies.forEach(e => e.draw());
    bullets.forEach(b => b.draw());
    explosions.forEach(x => x.draw());

    if (currentState === STATE.PAUSED) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.textAlign = "center";
      ctx.font = "bold 40px 'Courier New'";
      ctx.fillStyle = "#f8d800";
      ctx.fillText("GAME PAUSED", canvas.width / 2, canvas.height / 2 - 10);

      ctx.font = "16px 'Courier New'";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("Press P to Resume", canvas.width / 2, canvas.height / 2 + 30);
    }

    if (currentState === STATE.GAMEOVER || currentState === STATE.VICTORY) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.textAlign = "center";
      ctx.font = "bold 40px 'Courier New'";
      ctx.fillStyle = currentState === STATE.GAMEOVER ? "#ff3333" : "#33ff33";
      ctx.fillText(
        currentState === STATE.GAMEOVER ? "GAME OVER" : "YOU SURVIVED!",
        canvas.width / 2,
        canvas.height / 2 - 20
      );

      ctx.font = "18px 'Courier New'";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("Press R / ESC for Main Menu", canvas.width / 2, canvas.height / 2 + 30);
    }
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);