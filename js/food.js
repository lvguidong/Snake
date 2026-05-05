class FoodManager {
  constructor(gridSize) {
    this.gridSize = gridSize;
    this.foods = [];
    this.spawnTimer = 0;
    this.spawnInterval = 200; // ticks between special food spawns
  }

  reset() {
    this.foods = [];
    this.spawnTimer = 0;
  }

  // Get all occupied positions (snake body + existing foods)
  getOccupied(snakeBody) {
    const occupied = new Set();
    for (const seg of snakeBody) occupied.add(`${seg.x},${seg.y}`);
    for (const food of this.foods) occupied.add(`${food.x},${food.y}`);
    return occupied;
  }

  // Spawn a regular apple if none exists
  ensureRegular(snakeBody) {
    if (!this.foods.some(f => f.type === 'apple')) {
      this.spawn('apple', snakeBody);
    }
  }

  spawn(type, snakeBody) {
    const occupied = this.getOccupied(snakeBody);
    let x, y, tries = 0;
    do {
      x = Math.floor(Math.random() * this.gridSize);
      y = Math.floor(Math.random() * this.gridSize);
      tries++;
    } while (occupied.has(`${x},${y}`) && tries < 100);

    if (tries >= 100) return; // grid full

    const foodData = {
      apple:  { color: '#ff4444', points: 10, grow: 1,  sfx: 'eat' },
      star:   { color: '#ffd700', points: 30, grow: 1,  sfx: 'starEat', speedBoost: true },
      pill:   { color: '#4488ff', points: 5,  grow: -2, sfx: 'eat' },
      shield: { color: '#aaaaaa', points: 0,  grow: 1,  sfx: 'shield' },
      bomb:   { color: '#333333', points: 0,  grow: 0,  sfx: 'eat', kill: true }
    };

    this.foods.push({ x, y, type, ...foodData[type] });
  }

  // Check if head position eats any food
  checkEat(x, y) {
    const idx = this.foods.findIndex(f => f.x === x && f.y === y);
    if (idx === -1) return null;
    const food = this.foods[idx];
    this.foods.splice(idx, 1);
    return food;
  }

  // Tick for spawning special foods
  tick(snakeBody) {
    this.spawnTimer++;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      const types = ['star', 'pill', 'shield'];
      const type = types[Math.floor(Math.random() * types.length)];
      // Only spawn if none of this type exists
      if (!this.foods.some(f => f.type === type)) {
        this.spawn(type, snakeBody);
      }
    }
  }
}
