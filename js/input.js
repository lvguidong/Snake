const InputHandler = {
  direction: null,

  init(onDirection) {
    this.onDirection = onDirection;
    this.setupKeyboard();
    this.setupTouch();
    this.setupDPad();
  },

  setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      const map = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right',
        W: 'up', S: 'down', A: 'left', D: 'right'
      };
      if (map[e.key]) {
        e.preventDefault();
        this.onDirection(map[e.key]);
      }
    });
  },

  setupTouch() {
    let startX, startY;
    document.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const minSwipe = 30;
      if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.onDirection(dx > 0 ? 'right' : 'left');
      } else {
        this.onDirection(dy > 0 ? 'down' : 'up');
      }
      startX = startY = null;
    }, { passive: true });
  },

  setupDPad() {
    for (const dir of ['up', 'down', 'left', 'right']) {
      const btn = document.querySelector(`.dpad-btn[data-dir="${dir}"]`);
      if (btn) {
        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          this.onDirection(dir);
        });
        btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
          this.onDirection(dir);
        });
      }
    }
  }
};
