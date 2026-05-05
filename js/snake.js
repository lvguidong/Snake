class Snake {
  constructor(gridSize) {
    this.gridSize = gridSize;
    this.reset();
  }

  reset() {
    const mid = Math.floor(this.gridSize / 2);
    this.body = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid }
    ];
    this.direction = 'right';
    this.nextDirection = 'right';
    this.hasShield = false;
    this.isSpeedActive = false;
  }

  get head() { return this.body[0]; }
  get length() { return this.body.length; }

  setDirection(dir) {
    const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (dir !== opposites[this.direction]) this.nextDirection = dir;
  }

  move() {
    this.direction = this.nextDirection;
    const head = this.head;
    let nx = head.x, ny = head.y;
    switch (this.direction) {
      case 'up': ny--; break;
      case 'down': ny++; break;
      case 'left': nx--; break;
      case 'right': nx++; break;
    }
    this.body.unshift({ x: nx, y: ny });
    // Remove tail by default; caller keeps tail if food eaten
    this.body.pop();
  }

  grow(amount = 1) {
    for (let i = 0; i < amount; i++) {
      const last = this.body[this.body.length - 1];
      this.body.push({ x: last.x, y: last.y });
    }
  }

  shrink(amount = 1) {
    for (let i = 0; i < amount && this.body.length > 2; i++) {
      this.body.pop();
    }
  }

  checkWallCollision() {
    const h = this.head;
    return h.x < 0 || h.x >= this.gridSize || h.y < 0 || h.y >= this.gridSize;
  }

  checkSelfCollision() {
    const h = this.head;
    for (let i = 1; i < this.body.length; i++) {
      if (this.body[i].x === h.x && this.body[i].y === h.y) return true;
    }
    return false;
  }
}
