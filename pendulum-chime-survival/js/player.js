export class Player {
  constructor() {
    this.pos = { x: 170, y: 430 };
    this.velocity = { x: 0, y: 0 };
    this.keys = new Set();
  }

  handleKeyDown(key) {
    this.keys.add(key.toLowerCase());
  }

  handleKeyUp(key) {
    this.keys.delete(key.toLowerCase());
  }

  setMouse(x, y) {
    this.target = { x, y };
  }

  update(dt, bounds) {
    const speed = 260;
    let dx = 0;
    let dy = 0;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;

    if (dx || dy) {
      const length = Math.hypot(dx, dy);
      this.pos.x += dx / length * speed * dt;
      this.pos.y += dy / length * speed * dt;
      this.target = null;
    } else if (this.target) {
      const tx = this.target.x - this.pos.x;
      const ty = this.target.y - this.pos.y;
      const distance = Math.hypot(tx, ty);
      if (distance > 3) {
        this.pos.x += tx / distance * Math.min(distance, 500 * dt);
        this.pos.y += ty / distance * Math.min(distance, 500 * dt);
      }
    }

    this.pos.x = Math.max(bounds.left, Math.min(bounds.right, this.pos.x));
    this.pos.y = Math.max(bounds.top, Math.min(bounds.bottom, this.pos.y));
  }
}
