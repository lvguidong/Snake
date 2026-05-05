const Achievements = {
  definitions: [
    { id: 'first_food', name: '初出茅庐', desc: '首次吃到食物', icon: '🍎' },
    { id: 'score_100', name: '小有所成', desc: '达到 100 分', icon: '⭐' },
    { id: 'score_500', name: '贪吃之王', desc: '达到 500 分', icon: '👑' },
    { id: 'length_50', name: '无尽长蛇', desc: '蛇身长度达到 50', icon: '🐍' },
    { id: 'speed_30', name: '速度与激情', desc: '在加速状态下存活 30 秒', icon: '⚡' },
    { id: 'shield_3', name: '护盾大师', desc: '使用护盾免疫死亡 3 次', icon: '🛡️' },
    { id: 'collector', name: '收藏家', desc: '解锁所有皮肤', icon: '🎨' }
  ],

  // Session tracking
  stats: {
    totalFood: 0,
    shieldUses: 0,
    speedTime: 0,
    speedActive: false,
    speedCheckInterval: null
  },

  reset() {
    this.stats = { totalFood: 0, shieldUses: 0, speedTime: 0, speedActive: false, speedCheckInterval: null };
  },

  check(type, value) {
    const unlocked = Storage.getAchievements();
    const checks = [];

    switch (type) {
      case 'eat':
        this.stats.totalFood++;
        if (!unlocked.first_food) checks.push('first_food');
        break;
      case 'score':
        if (value >= 100 && !unlocked.score_100) checks.push('score_100');
        if (value >= 500 && !unlocked.score_500) checks.push('score_500');
        break;
      case 'length':
        if (value >= 50 && !unlocked.length_50) checks.push('length_50');
        break;
      case 'speed_start':
        this.stats.speedActive = true;
        this.stats.speedTime = 0;
        if (this.stats.speedCheckInterval) clearInterval(this.stats.speedCheckInterval);
        this.stats.speedCheckInterval = setInterval(() => {
          this.stats.speedTime++;
          const ach = Storage.getAchievements();
          if (this.stats.speedTime >= 30 && !ach.speed_30) {
            this.trigger('speed_30');
          }
        }, 1000);
        break;
      case 'speed_end':
        this.stats.speedActive = false;
        if (this.stats.speedCheckInterval) { clearInterval(this.stats.speedCheckInterval); this.stats.speedCheckInterval = null; }
        break;
      case 'shield':
        this.stats.shieldUses++;
        if (this.stats.shieldUses >= 3 && !unlocked.shield_3) checks.push('shield_3');
        break;
    }

    const newly = [];
    for (const id of checks) {
      if (this.trigger(id)) newly.push(id);
    }
    return newly;
  },

  trigger(id) {
    if (Storage.unlockAchievement(id)) {
      AudioManager.playAchievement();
      UI.showAchievementToast(this.definitions.find(a => a.id === id));
      this.checkCollector();
      return true;
    }
    return false;
  },

  checkCollector() {
    const allIds = this.definitions.map(a => a.id);
    const unlocked = Object.keys(Storage.getAchievements());
    if (allIds.every(id => id === 'collector' || unlocked.includes(id))) {
      const ach = Storage.getAchievements();
      if (!ach.collector) this.trigger('collector');
    }
  },

  getUnlocked() { return Storage.getAchievements(); },

  getAll() {
    const unlocked = this.getUnlocked();
    return this.definitions.map(a => ({
      ...a,
      unlocked: !!unlocked[a.id]
    }));
  }
};
