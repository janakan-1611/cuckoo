export class HUD {
  draw(ctx, game) {
    const level = game.level;
    ctx.save();
    ctx.fillStyle = "rgba(16,10,8,.92)";
    ctx.fillRect(0, 0, 1280, 82);
    ctx.strokeStyle = "#9b793e";
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 1256, 58);

    ctx.fillStyle = "#eadcbb";
    ctx.font = "bold 18px Georgia";
    ctx.fillText(`LEVEL ${level.id}: ${level.name}`, 34, 38);
    ctx.font = "15px Georgia";
    ctx.fillText(game.objective, 34, 61);

    const items = [
      ["Completion", `${game.completion.toFixed(0)}%`],
      ["Accuracy", `${game.accuracy.toFixed(0)}%`],
      ["Temp", `${game.temperature.temperature.toFixed(1)}C`],
      ["Phase", game.temperature.phase],
      ["Scale", `${game.pantograph.scale.toFixed(2)}x`],
      ["Timer", `${Math.max(0, Math.ceil(game.timeLeft))}s`],
      ["Stability", `${game.stability}%`]
    ];
    let x = 420;
    for (const [label, value] of items) {
      ctx.fillStyle = "#c99a45";
      ctx.font = "12px Georgia";
      ctx.fillText(label.toUpperCase(), 10 + x, 28);
      ctx.fillStyle = "#f4e7c2";
      ctx.font = "bold 17px Georgia";
      ctx.fillText(value, x, 52);
      x += 112;
    }

    ctx.fillStyle = "#c99a45";
    ctx.fillRect(120, 68, 1040, 4);
    ctx.restore();
  }
}
