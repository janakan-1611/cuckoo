export class Blueprint {
  constructor() {}

  create(level) {
    this.level = level;
    const mini = [
      { x: 610, y: 300 },
      { x: 690, y: 240 },
      { x: 770, y: 300 },
      { x: 770, y: 390 },
      { x: 690, y: 450 },
      { x: 610, y: 390 }
    ];
    if (level.id === 1) mini.splice(3, 3);
    if (level.id === 2) mini.push({ x: 610, y: 300 });
    if (level.id === 3) {
      mini.splice(2, 0, { x: 820, y: 270 }, { x: 830, y: 350 });
      mini.push({ x: 610, y: 300 });
    }
    this.path = mini;
    this.traces = [];
  }

  addTrace(point) {
    const previous = this.traces[this.traces.length - 1];
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 2) {
      this.traces.push({ x: point.x, y: point.y });
    }
  }

  accuracy() {
    if (!this.traces.length) return 0;
    let close = 0;
    for (const trace of this.traces) {
      let nearest = Infinity;
      for (const target of this.path) {
        nearest = Math.min(nearest, Math.hypot(trace.x - target.x, trace.y - target.y));
      }
      if (nearest < 32) close++;
    }
    return Math.min(100, (close / this.traces.length) * 100);
  }

  completion() {
    if (!this.traces.length) return 0;
    let covered = 0;
    for (const target of this.path) {
      const hit = this.traces.some((trace) => Math.hypot(trace.x - target.x, trace.y - target.y) < 38);
      if (hit) covered++;
    }
    return (covered / this.path.length) * 100;
  }

  draw(ctx) {
    ctx.save();
    ctx.fillStyle = "#d9c997";
    ctx.strokeStyle = "#60462d";
    ctx.lineWidth = 5;
    ctx.fillRect(560, 160, 310, 360);
    ctx.strokeRect(560, 160, 310, 360);
    ctx.strokeStyle = "rgba(60,72,86,.28)";
    ctx.lineWidth = 1;
    for (let x = 560; x <= 870; x += 31) {
      ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 520); ctx.stroke();
    }
    for (let y = 160; y <= 520; y += 30) {
      ctx.beginPath(); ctx.moveTo(560, y); ctx.lineTo(870, y); ctx.stroke();
    }

    ctx.strokeStyle = "#536476";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    this.path.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "#2d7f78";
    ctx.lineWidth = 5;
    ctx.beginPath();
    this.traces.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
    ctx.restore();
  }
}
