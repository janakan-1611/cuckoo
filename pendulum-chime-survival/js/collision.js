export function circleCollision(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) < (a.radius + b.radius);
}

export function lineCircleHit(a, b, circle, radius) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lengthSq = abx * abx + aby * aby;
  if (!lengthSq) return Math.hypot(a.x - circle.x, a.y - circle.y) < radius;
  const t = Math.max(0, Math.min(1,
    ((circle.x - a.x) * abx + (circle.y - a.y) * aby) / lengthSq));
  const x = a.x + t * abx;
  const y = a.y + t * aby;
  return Math.hypot(x - circle.x, y - circle.y) < radius;
}
