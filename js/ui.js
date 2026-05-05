const UI = {
  screens: {},
  currentScreen: 'menu',

  init() {
    this.screens = {
      menu: document.getElementById('menu-screen'),
      game: document.getElementById('game-screen'),
      gameover: document.getElementById('gameover-screen'),
      pause: document.getElementById('pause-screen'),
      settings: document.getElementById('settings-screen'),
      leaderboard: document.getElementById('leaderboard-screen'),
      achievements: document.getElementById('achievements-screen'),
      skins: document.getElementById('skins-screen')
    };
    this.applyTheme(Storage.getBgTheme());
  },

  show(name) {
    for (const [key, el] of Object.entries(this.screens)) {
      el.classList.toggle('active', key === name);
    }
    this.currentScreen = name;
  },

  showOverlay(name) {
    this.screens[name].classList.add('active');
  },

  hideOverlay(name) {
    this.screens[name].classList.remove('active');
  },

  updateScore(score, highscore) {
    document.getElementById('score-display').textContent = `分数: ${score}`;
    document.getElementById('highscore-display').textContent = `最高: ${highscore}`;
  },

  showGameOver(score, length, time, isNewHigh) {
    document.getElementById('final-score').textContent = `分数: ${score}`;
    document.getElementById('final-length').textContent = `长度: ${length}`;
    document.getElementById('final-time').textContent = `用时: ${time}s`;
    document.getElementById('new-highscore').style.display = isNewHigh ? 'block' : 'none';
  },

  updatePauseBtn(paused) {
    document.getElementById('btn-pause').textContent = paused ? '继续' : '暂停';
  },

  // Settings
  loadSettingsUI() {
    const s = Storage.getSettings();
    document.querySelectorAll('#speed-options .setting-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.value === s.speed);
    });
    document.querySelectorAll('#grid-options .setting-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.value === String(s.gridSize));
    });
    document.getElementById('toggle-bgm').checked = s.bgm;
    document.getElementById('toggle-sfx').checked = s.sfx;
  },

  getSelectedSetting(group) {
    const active = document.querySelector(`#${group} .setting-opt.active`);
    return active ? active.dataset.value : null;
  },

  // Leaderboard
  renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    const board = Storage.getLeaderboard();
    if (board.length === 0) {
      list.innerHTML = '<li style="justify-content:center;color:var(--text-secondary);">暂无记录</li>';
      return;
    }
    list.innerHTML = board.map((entry, i) =>
      `<li><span>#${i + 1} ${entry.score}分</span><span>${entry.length}节 / ${entry.time}s</span></li>`
    ).join('');
  },

  // Achievements
  renderAchievements() {
    const container = document.getElementById('achievements-list');
    const achievements = Achievements.getAll();
    container.innerHTML = achievements.map(a =>
      `<div class="achievement-card ${a.unlocked ? 'unlocked' : 'locked'}">
        <span class="achievement-icon">${a.unlocked ? a.icon : '🔒'}</span>
        <div class="achievement-info">
          <h4>${a.unlocked ? a.name : '???'}</h4>
          <p>${a.desc}</p>
        </div>
      </div>`
    ).join('');
  },

  // Skins
  renderSkins() {
    const skinsGrid = document.getElementById('snake-skins');
    const themesGrid = document.getElementById('bg-themes');
    const unlocked = Storage.getUnlockedSkins();
    const currentSkin = Storage.getSnakeSkin();
    const currentTheme = Storage.getBgTheme();

    const skinNames = {
      classic: '经典绿', fire: '火焰橙', ice: '冰霜蓝', dark: '暗黑紫', rainbow: '彩虹'
    };
    const skinColors = {
      classic: '#44bb44', fire: '#ff6600', ice: '#44aaff', dark: '#7755bb', rainbow: 'linear-gradient(135deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f)'
    };
    const themeNames = {
      dark: '经典深色', light: '浅色模式', retro: '像素复古', rainbow: '渐变彩色'
    };
    const themeColors = {
      dark: '#1a1a2e', light: '#f0f0f0', retro: '#0f0f0f', rainbow: 'linear-gradient(135deg, #667eea, #764ba2)'
    };

    skinsGrid.innerHTML = Object.keys(Renderer.SKINS).map(name => {
      const isUnlocked = unlocked.includes(name);
      const isSelected = currentSkin === name;
      return `<div class="skin-item ${isSelected ? 'selected' : ''} ${isUnlocked ? '' : 'locked'}" data-skin="${name}" data-type="snake">
        <div class="skin-color" style="background:${skinColors[name]};border:2px solid ${skinColors[name]};"></div>
        <div class="skin-name">${isUnlocked ? skinNames[name] : skinNames[name] + ' (锁定)'}</div>
      </div>`;
    }).join('');

    themesGrid.innerHTML = Object.keys(Renderer.THEMES).map(name => {
      const isSelected = currentTheme === name;
      return `<div class="skin-item ${isSelected ? 'selected' : ''}" data-skin="${name}" data-type="theme">
        <div class="skin-color" style="background:${themeColors[name]};"></div>
        <div class="skin-name">${themeNames[name]}</div>
      </div>`;
    }).join('');

    // Click handlers
    skinsGrid.querySelectorAll('.skin-item[data-type="snake"]').forEach(el => {
      el.addEventListener('click', () => {
        if (unlocked.includes(el.dataset.skin)) {
          Storage.setSnakeSkin(el.dataset.skin);
          this.renderSkins();
        }
      });
    });
    themesGrid.querySelectorAll('.skin-item[data-type="theme"]').forEach(el => {
      el.addEventListener('click', () => {
        Storage.setBgTheme(el.dataset.skin);
        this.applyTheme(el.dataset.skin);
        this.renderSkins();
      });
    });
  },

  applyTheme(name) {
    if (name === 'dark') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', name);
    }
  },

  // Achievement toast
  showAchievementToast(achievement) {
    const toast = document.getElementById('achievement-toast');
    document.getElementById('toast-achievement-name').textContent = achievement.name;
    toast.style.display = 'flex';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 3000);
  }
};
