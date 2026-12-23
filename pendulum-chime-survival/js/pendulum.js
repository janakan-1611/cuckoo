export class Pendulum {
  constructor(x, y, length, speed, phase = 0) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.speed = speed;
    this.phase = phase;
    this.angle = 0;
  }

  update(dt) {
    this.phase += this.speed * dt;
    this.angle = Math.sin(this.phase) * 0.42;
  }

  draw(ctx) {
    const bobX = this.x + Math.sin(this.angle) * this.length;
    const bobY = this.y + Math.cos(this.angle) * this.length;
    ctx.save();
    ctx.strokeStyle = "#a7793a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();
    ctx.fillStyle = "#b18a43";
    ctx.beginPath();
    ctx.ellipse(bobX, bobY, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0cf73";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  get sync() {
    return Math.abs(Math.sin(this.phase));
  }
}
