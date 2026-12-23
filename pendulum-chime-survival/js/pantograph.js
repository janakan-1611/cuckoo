export class Pantograph {
  constructor() {
    this.pivot = { x: 150, y: 575 };
    this.input = { x: 170, y: 430 };
    this.output = { x: 0, y: 0 };
    this.scale = 1.25;
    this.alignment = 1;
    this.nodes = 2;
  }

  reset(level) {
    this.nodes = level.nodes;
    this.scale = level.id === 1 ? 1.25 : level.id === 2 ? 1.45 : 1.65;
    this.pivot = { x: 330, y: 575 };
    this.input = { x: 280, y: 430 };
    this.update(this.input, 1);
  }

  update(input, thermalFactor = 1) {
    this.input.x = input.x;
    this.input.y = input.y;
    const dx = this.input.x - this.pivot.x;
    const dy = this.input.y - this.pivot.y;
    const effectiveScale = this.scale * thermalFactor * this.alignment;
    this.output.x = this.pivot.x + dx * effectiveScale;
    this.output.y = this.pivot.y + dy * effectiveScale;
  }

  changeScale(amount) {
    this.scale = Math.max(.55, Math.min(2.5, this.scale + amount));
  }

  recalibrate() {
    this.alignment = 1;
  }

  draw(ctx) {
    const brass = "#d7ad55";
    const copper = "#9b5937";
    ctx.save();
    ctx.lineCap = "round";

    ctx.strokeStyle = brass;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(this.pivot.x, this.pivot.y);
    ctx.lineTo(this.input.x, this.input.y);
    ctx.stroke();

    ctx.strokeStyle = copper;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(this.input.x, this.input.y);
    ctx.lineTo(this.output.x, this.output.y);
    ctx.stroke();

    if (this.nodes > 2) {
      ctx.strokeStyle = brass;
      ctx.lineWidth = 5;
      for (let i = 1; i < this.nodes; i++) {
        const t = i / this.nodes;
        const x = this.pivot.x + (this.output.x - this.pivot.x) * t;
        const y = this.pivot.y + (this.output.y - this.pivot.y) * t;
        ctx.beginPath();
        ctx.moveTo(x - 18, y + 10);
        ctx.lineTo(x + 18, y - 10);
        ctx.stroke();
      }
    }

    ctx.fillStyle = brass;
    for (const point of [this.pivot, this.input]) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#5d421f";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.fillStyle = "#f0d789";
    ctx.beginPath();
    ctx.arc(this.output.x, this.output.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
