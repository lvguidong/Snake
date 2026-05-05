const Storage = {
  PREFIX: 'snake_',

  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(this.PREFIX + key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },

  set(key, value) {
    try { localStorage.setItem(this.PREFIX + key, JSON.stringify(value)); } catch {}
  },

  // High score
  getHighScore() { return this.get('highscore', 0); },
  saveScore(score) {
    if (score > this.getHighScore()) {
      this.set('highscore', score);
      return true;
    }
    return false;
  },

  // Leaderboard
  getLeaderboard() { return this.get('leaderboard', []); },
  addScore(entry) {
    const board = this.getLeaderboard();
    board.push(entry);
    board.sort((a, b) => b.score - a.score);
    this.set('leaderboard', board.slice(0, 10));
  },
  clearLeaderboard() { this.set('leaderboard', []); },

  // Settings
  getSettings() {
    return this.get('settings', {
      speed: 'medium',
      gridSize: 20,
      bgm: true,
      sfx: true,
      vibration: true
    });
  },
  saveSettings(settings) { this.set('settings', settings); },

  // Active skin/theme
  getSnakeSkin() { return this.get('snake_skin', 'classic'); },
  setSnakeSkin(name) { this.set('snake_skin', name); },
  getBgTheme() { return this.get('bg_theme', 'dark'); },
  setBgTheme(name) { this.set('bg_theme', name); },

  // Unlocked skins
  getUnlockedSkins() { return this.get('unlocked_skins', ['classic']); },
  unlockSkin(name) {
    const skins = this.getUnlockedSkins();
    if (!skins.includes(name)) {
      skins.push(name);
      this.set('unlocked_skins', skins);
    }
  },

  // Achievements
  getAchievements() { return this.get('achievements', {}); },
  unlockAchievement(id) {
    const achievements = this.getAchievements();
    if (!achievements[id]) {
      achievements[id] = Date.now();
      this.set('achievements', achievements);
      return true;
    }
    return false;
  }
};
