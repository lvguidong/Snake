class Renderer {
  constructor(canvas, gridSize) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.gridSize = gridSize;
    this.cellSize = Math.min(
      Math.floor(Math.min(window.innerWidth * 0.9, 520) / gridSize),
      25
    );
    this.canvas.width = this.cellSize * this.gridSize;
    this.canvas.height = this.cellSize * this.gridSize;
    this.particles = [];
  }

  resize(gridSize) {
    this.gridSize = gridSize;
    this.cellSize = Math.min(
      Math.floor(Math.min(window.innerWidth * 0.9, 520) / gridSize),
      25
    );
    this.canvas.width = this.cellSize * this.gridSize;
    this.canvas.height = this.cellSize * this.gridSize;
  }

  clear() {
    this.ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--canvas-bg').trim() || '#0a0a15';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    // Draw grid lines
    this.ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--grid-line').trim() || 'rgba(255,255,255,0.03)';
    this.ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.gridSize; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.cellSize, 0);
      this.ctx.lineTo(i * this.cellSize, this.canvas.height);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.cellSize);
      this.ctx.lineTo(this.canvas.width, i * this.cellSize);
      this.ctx.stroke();
    }
  }

  drawSnake(snake) {
    const skin = Storage.getSnakeSkin();
    const colors = Renderer.SKINS[skin] || Renderer.SKINS.classic;
    const cs = this.cellSize;
    const pad = Math.max(1, cs * 0.1);

    for (let i = snake.body.length - 1; i >= 0; i--) {
      const seg = snake.body[i];
      const color = Array.isArray(colors)
        ? colors[i % colors.length]
        : colors;

      this.ctx.fillStyle = color;
      const radius = i === 0 ? cs * 0.35 : cs * 0.3;
      this.roundRect(
        seg.x * cs + pad,
        seg.y * cs + pad,
        cs - pad * 2,
        cs - pad * 2,
        radius
      );
      this.ctx.fill();

      // Eyes on head
      if (i === 0) {
        this.drawEyes(seg, snake.direction, cs);
      }
    }

    // Shield glow
    if (snake.hasShield) {
      this.ctx.fillStyle = 'rgba(170,170,170,0.15)';
      this.roundRect(
        snake.head.x * cs - 2,
        snake.head.y * cs - 2,
        cs + 4,
        cs + 4,
        cs * 0.4
      );
      this.ctx.fill();
    }
  }

  drawEyes(head, dir, cs) {
    const eyeSize = cs * 0.12;
    const cx = head.x * cs + cs / 2;
    const cy = head.y * cs + cs / 2;
    let offsets;
    switch (dir) {
      case 'up':    offsets = [[-0.2, -0.25], [0.2, -0.25]]; break;
      case 'down':  offsets = [[-0.2, 0.25], [0.2, 0.25]]; break;
      case 'left':  offsets = [[-0.25, -0.2], [-0.25, 0.2]]; break;
      case 'right': offsets = [[0.25, -0.2], [0.25, 0.2]]; break;
    }
    this.ctx.fillStyle = '#fff';
    for (const [ox, oy] of offsets) {
      this.ctx.beginPath();
      this.ctx.arc(cx + cs * ox, cy + cs * oy, eyeSize, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.fillStyle = '#111';
    for (const [ox, oy] of offsets) {
      this.ctx.beginPath();
      this.ctx.arc(cx + cs * ox, cy + cs * oy, eyeSize * 0.6, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawFood(foodManager) {
    const cs = this.cellSize;
    for (const food of foodManager.foods) {
      const cx = food.x * cs + cs / 2;
      const cy = food.y * cs + cs / 2;
      const r = cs * 0.35;

      this.ctx.fillStyle = food.color;
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
      this.ctx.fill();

      // Star shape for star food
      if (food.type === 'star') {
        this.ctx.fillStyle = '#fff';
        this.ctx.font = `${cs * 0.4}px sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('★', cx, cy);
      }
      // Plus sign for shield
      if (food.type === 'shield') {
        this.ctx.fillStyle = '#fff';
        this.ctx.font = `bold ${cs * 0.45}px sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('+', cx, cy);
      }
      // X for bomb
      if (food.type === 'bomb') {
        this.ctx.fillStyle = '#f44';
        this.ctx.font = `bold ${cs * 0.4}px sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('×', cx, cy);
      }
    }
  }

  drawParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }

  spawnParticles(x, y, color, count = 8) {
    const cs = this.cellSize;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x * cs + cs / 2,
        y: y * cs + cs / 2,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: Math.random() * 3 + 1,
        color,
        life: 1
      });
    }
  }

  roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.arcTo(x + w, y, x + w, y + r, r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.arcTo(x, y + h, x, y + h - r, r);
    this.ctx.lineTo(x, y + r);
    this.ctx.arcTo(x, y, x + r, y, r);
    this.ctx.closePath();
  }

  static SKINS = {
    classic: ['#44bb44', '#33aa33', '#229922'],
    fire:    ['#ff4400', '#ff6600', '#ff8800', '#ffaa00'],
    ice:     ['#44aaff', '#66ccff', '#88ddff', '#aaeeff'],
    dark:    ['#6644aa', '#7755bb', '#8866cc', '#9977dd'],
    rainbow: ['#ff4444', '#ffaa00', '#ffff00', '#44ff44', '#4488ff', '#aa44ff']
  };

  static THEMES = {
    dark: 'dark',
    light: 'light',
    retro: 'retro',
    rainbow: 'rainbow'
  };
}
