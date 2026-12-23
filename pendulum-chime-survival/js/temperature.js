export class Temperature {
  constructor(active = false) {
    this.active = active;
    this.temperature = 20;
    this.phase = "CONTRACTION";
    this.timer = 0;
  }

  reset(active) {
    this.active = active;
    this.temperature = 20;
    this.phase = "CONTRACTION";
    this.timer = 0;
  }

  update(dt) {
    if (!this.active) return;
    this.timer += dt;
    if (this.timer >= 10) {
      this.timer = 0;
      this.phase = this.phase === "EXPANSION" ? "CONTRACTION" : "EXPANSION";
    }
    const target = this.phase === "EXPANSION" ? 36 : 8;
    this.temperature += (target - this.temperature) * dt * 0.22;
  }

  get factor() {
    if (!this.active) return 1;
    return 0.92 + ((this.temperature - 8) / 28) * 0.16;
  }
}
