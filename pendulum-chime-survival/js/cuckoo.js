export class Cuckoo {
  constructor() {}

  create(level) {
    this.weights = [];
    for (let i = 0; i < level.weights; i++) {
      this.weights.push({
        x: 930 + i * 70,
        y: 300 + (i % 2) * 100,
        radius: 22,
        speed: 70 + i * 24,
        phase: i * 1.7,
        axis: i % 2 ? "y" : "x"
      });
    }
  }

  update(dt) {
    for (const weight of this.weights) {
      weight.phase += weight.speed * dt / 150;
      if (weight.axis === "x") {
        weight.x = 930 + Math.sin(weight.phase) * 180;
      } else {
        weight.y = 300 + Math.sin(weight.phase) * 170;
      }
    }
  }

  draw(ctx) {
    for (const weight of this.weights) {
      ctx.save();
      ctx.translate(weight.x, weight.y);
      ctx.fillStyle = "#ad6c36";
      ctx.strokeStyle = "#e2bf66";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(24, -8); ctx.lineTo(18, 24);
      ctx.lineTo(-18, 24); ctx.lineTo(-24, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1b1a1a";
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}
