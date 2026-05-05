const Game = {
  canvas: null,
  snake: null,
  foodManager: null,
  renderer: null,
  settings: null,

  // State
  running: false,
  paused: false,
  gameOver: false,
  score: 0,
  startTime: 0,
  tickInterval: null,
  animFrame: null,

  // Speed config
  SPEED_MAP: { slow: 6, medium: 8, fast: 12, extreme: 18 },

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.settings = Storage.getSettings();
    AudioManager.init();
    UI.init();

    this.snake = new Snake(this.settings.gridSize);
    this.foodManager = new FoodManager(this.settings.gridSize);
    this.renderer = new Renderer(this.canvas, this.settings.gridSize);

    this.setupEventListeners();
    UI.show('menu');
    UI.updateScore(0, Storage.getHighScore());
  },

  start() {
    this.reset();
    this.running = true;
    this.gameOver = false;
    this.paused = false;
    this.startTime = Date.now();
    Achievements.reset();
    UI.show('game');
    this.updateHUD();

    // Game loop with fixed tick rate
    const speed = this.SPEED_MAP[this.settings.speed] || 8;
    this.tickInterval = 1000 / speed;
    this.lastTick = performance.now();

    this.gameLoop = this.gameLoop.bind(this);
    this.animFrame = requestAnimationFrame(this.gameLoop);
  },

  reset() {
    this.snake = new Snake(this.settings.gridSize);
    this.foodManager = new FoodManager(this.settings.gridSize);
    this.renderer.resize(this.settings.gridSize);
    this.score = 0;
    this.foodManager.ensureRegular(this.snake.body);
  },

  gameLoop(timestamp) {
    if (!this.running) return;
    if (this.paused) { this.animFrame = requestAnimationFrame(this.gameLoop); return; }

    if (timestamp - this.lastTick >= this.tickInterval) {
      this.tick();
      this.lastTick = timestamp;
    }

    this.render();
    this.animFrame = requestAnimationFrame(this.gameLoop);
  },

  tick() {
    this.snake.move();

    // Wall collision
    if (this.snake.checkWallCollision()) {
      if (this.snake.hasShield) {
        this.snake.hasShield = false;
        AudioManager.playShield();
        // Bounce back: reverse direction
        this.snake.setDirection(this.oppositeDir(this.snake.direction));
      } else {
        this.endGame();
        return;
      }
    }

    // Self collision
    if (this.snake.checkSelfCollision()) {
      if (this.snake.hasShield) {
        this.snake.hasShield = false;
        AudioManager.playShield();
        this.snake.setDirection(this.oppositeDir(this.snake.direction));
      } else {
        this.endGame();
        return;
      }
    }

    // Food check
    const eaten = this.foodManager.checkEat(this.snake.head.x, this.snake.head.y);
    if (eaten) {
      if (eaten.kill) {
        this.endGame();
        return;
      }

      if (eaten.grow < 0) {
        this.snake.shrink(Math.abs(eaten.grow));
      } else {
        this.snake.grow(eaten.grow);
      }
      this.score += eaten.points;

      const sfxMap = { eat: 'playEat', starEat: 'playStarEat', shield: 'playShield' };
      AudioManager[sfxMap[eaten.sfx] || 'playEat']();
      this.renderer.spawnParticles(this.snake.head.x, this.snake.head.y, eaten.color);

      // Special effects
      if (eaten.speedBoost) {
        this.snake.isSpeedActive = true;
        this.tickInterval = 1000 / (this.SPEED_MAP[this.settings.speed] * 1.5);
        Achievements.check('speed_start');
      } else if (this.snake.isSpeedActive) {
        // Reset speed after eating non-star food
        this.snake.isSpeedActive = false;
        this.tickInterval = 1000 / (this.SPEED_MAP[this.settings.speed]);
        Achievements.check('speed_end');
      }

      if (eaten.type === 'shield') {
        this.snake.hasShield = true;
        Achievements.check('shield');
      }

      Achievements.check('eat');
      Achievements.check('score', this.score);
      Achievements.check('length', this.snake.length);

      // Ensure at least one apple always exists
      this.foodManager.ensureRegular(this.snake.body);
    }

    // Special food spawn timer
    this.foodManager.tick(this.snake.body);

    // Reset speed boost when apple is eaten (not special)
    // (We only set speed boost on star, it resets on next non-star food)

    this.updateHUD();
  },

  oppositeDir(dir) {
    return { up: 'down', down: 'up', left: 'right', right: 'left' }[dir];
  },

  render() {
    this.renderer.clear();
    this.renderer.drawSnake(this.snake);
    this.renderer.drawFood(this.foodManager);
    this.renderer.drawParticles();
  },

  updateHUD() {
    UI.updateScore(this.score, Storage.getHighScore());
  },

  pause() {
    this.paused = true;
    UI.updatePauseBtn(true);
    UI.showOverlay('pause');
  },

  resume() {
    this.paused = false;
    UI.updatePauseBtn(false);
    UI.hideOverlay('pause');
  },

  endGame() {
    this.running = false;
    this.gameOver = true;
    AudioManager.playGameOver();
    if (Achievements.stats.speedCheckInterval) clearInterval(Achievements.stats.speedCheckInterval);

    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const isNewHigh = Storage.saveScore(this.score);
    Storage.addScore({ score: this.score, length: this.snake.length, time: elapsed, date: new Date().toISOString() });

    UI.showGameOver(this.score, this.snake.length, elapsed, isNewHigh);
    UI.show('gameover');
  },

  setupEventListeners() {
    // Direction input
    InputHandler.init((dir) => {
      if (this.running && !this.paused) {
        this.snake.setDirection(dir);
      }
    });

    // Play
    document.getElementById('btn-play').addEventListener('click', () => {
      AudioManager.resume();
      this.start();
    });

    // Pause
    document.getElementById('btn-pause').addEventListener('click', () => {
      if (this.paused) this.resume();
      else this.pause();
    });

    // Sound toggle
    document.getElementById('btn-sound').addEventListener('click', () => {
      AudioManager.toggleSFX();
      this.settings.sfx = AudioManager.sfxEnabled;
      document.getElementById('btn-sound').textContent = `音效: ${AudioManager.sfxEnabled ? '开' : '关'}`;
      Storage.saveSettings(this.settings);
    });

    // Restart
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.start();
    });

    // Menu
    document.getElementById('btn-menu').addEventListener('click', () => {
      UI.show('menu');
      UI.updateScore(0, Storage.getHighScore());
    });

    // Resume from overlay
    document.getElementById('btn-resume').addEventListener('click', () => {
      this.resume();
    });

    // Settings
    document.getElementById('btn-settings').addEventListener('click', () => {
      UI.loadSettingsUI();
      UI.showOverlay('settings');
    });
    document.getElementById('btn-settings-back').addEventListener('click', () => {
      UI.hideOverlay('settings');
    });
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const speed = UI.getSelectedSetting('speed-options');
      const gridSize = parseInt(UI.getSelectedSetting('grid-options'));
      if (speed) this.settings.speed = speed;
      if (gridSize) this.settings.gridSize = gridSize;
      this.settings.bgm = document.getElementById('toggle-bgm').checked;
      this.settings.sfx = document.getElementById('toggle-sfx').checked;
      AudioManager.bgmEnabled = this.settings.bgm;
      AudioManager.sfxEnabled = this.settings.sfx;
      Storage.saveSettings(this.settings);
      UI.hideOverlay('settings');
    });

    // Setting option buttons
    document.querySelectorAll('#speed-options .setting-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.parentElement.querySelectorAll('.setting-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    document.querySelectorAll('#grid-options .setting-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.parentElement.querySelectorAll('.setting-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Leaderboard
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      UI.renderLeaderboard();
      UI.showOverlay('leaderboard');
    });
    document.getElementById('btn-leaderboard-back').addEventListener('click', () => {
      UI.hideOverlay('leaderboard');
    });
    document.getElementById('btn-clear-leaderboard').addEventListener('click', () => {
      if (confirm('确定要清除排行榜记录吗？')) {
        Storage.clearLeaderboard();
        UI.renderLeaderboard();
      }
    });

    // Achievements
    document.getElementById('btn-achievements').addEventListener('click', () => {
      UI.renderAchievements();
      UI.showOverlay('achievements');
    });
    document.getElementById('btn-achievements-back').addEventListener('click', () => {
      UI.hideOverlay('achievements');
    });

    // Skins
    document.getElementById('btn-skins').addEventListener('click', () => {
      UI.renderSkins();
      UI.showOverlay('skins');
    });
    document.getElementById('btn-skins-back').addEventListener('click', () => {
      UI.hideOverlay('skins');
    });

    // Pause key
    document.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'p' || e.key === 'P') && this.running) {
        e.preventDefault();
        if (this.paused) this.resume();
        else this.pause();
      }
    });
  }
};

// Boot
window.addEventListener('DOMContentLoaded', () => Game.init());
