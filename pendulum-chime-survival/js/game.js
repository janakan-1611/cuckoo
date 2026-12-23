import { Player } from "./player.js";
import { Pantograph } from "./pantograph.js";
import { Pendulum } from "./pendulum.js";
import { Blueprint } from "./blueprint.js";
import { Temperature } from "./temperature.js";
import { Cuckoo } from "./cuckoo.js";
import { circleCollision, lineCircleHit } from "./collision.js";
import { HUD } from "./hud.js";
import { AudioManager } from "./audio.js";
import { LEVELS } from "./levels.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.lastTime = 0;
    this.state = "MENU";
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.player = new Player();
    this.pantograph = new Pantograph();
    this.blueprint = new Blueprint();
    this.temperature = new Temperature(false);
    this.cuckoo = new Cuckoo();
    this.hud = new HUD();
    this.audio = new AudioManager();
    this.pendulums = [];
    this.selectedMenu = 0;
    this.mouseDown = false;
    this.drawing = false;
    this.timeLeft = this.level.time;
    this.stability = 100;
    this.completion = 0;
    this.accuracy = 0;
    this.objective = "Press Start Game to begin.";
    this.gameOverReason = "";
    this.bindEvents();
  }

  start() { requestAnimationFrame((time) => this.loop(time)); }

  bindEvents() {
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","escape"].includes(key)) {
        event.preventDefault();
      }
      if (key === "p") this.togglePause();
      if (key === "r" && ["PLAYING","PAUSED","GAME_OVER","LEVEL_COMPLETE"].includes(this.state)) this.restartLevel();
      if (key === "escape") this.state = "MENU";
      if (key === "e") this.pantograph.changeScale(.08);
      if (key === "q") this.pantograph.recalibrate();
      if (key === " ") this.drawing = true;
      this.player.handleKeyDown(key);
    });
    window.addEventListener("keyup", (event) => {
      const key = event.key.toLower();
      if (key === " ") this.drawing = false;
      this.player.handleKeyUp(key);
    });
    this.canvas.addEventListener("mousedown", (event) => {
      const point = this.getCanvasPoint(event);
      this.mouseDown = true;
      if (this.state === "PLAYING") {
        this.player.setMouse(point.x, point.y);
        this.drawing = true;
      }
      else this.handleMenuClick(point.x, point.y);
    });
    window.addEventListener("mouseup", () => { this.mouseDown = false; this.drawing = false; });
    this.canvas.addEventListener("mousemove", (event) => {
      if (this.mouseDown && this.state === "PLAYING") {
        const point = this.getCanvasPoint(event);
        this.player.setMouse(point.x, point.y);
      }
    });
  }

  getCanvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * 1280 / rect.width,
      y: (event.clientY - rect.top) * 720 / rect.height
    };
  }

  setupLevel(index) {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.player = new Player();
    this.player.pos = { x: 280, y: 430 };
    this.pantograph.reset(this.level);
    this.blueprint.create(this.level);
    this.temperature.reset(this.level.thermal);
    this.cuckoo.create(this.level);
    this.pendulums = [
      new Pendulum(940, 120, 90, 1.2),
      new Pendulum(1080, 120, 115, .8, 1),
      new Pendulum(1180, 145, 75, 1.5, 2)
    ].slice(0, this.level.id === 1 ? 1 : this.level.id === 2 ? 2 : 3);
    this.timeLeft = this.level.time;
    this.stability = 100;
    this.completion = 0;
    this.accuracy = 0;
    this.drawing = false;
    this.objective = "Trace the cream blueprint with the brass drawing point.";
  }

  startGame(index = 0) {
    this.setupLevel(index);
    this.state = "PLAYING";
  }

  restartLevel() {
    this.startGame(this.levelIndex);
  }

  togglePause() {
    if (this.state === "PLAYING") this.state = "PAUSED";
    else if (this.state === "PAUSED") this.state = "PLAYING";
  }

  handleMenuClick(x, y) {
    if (this.state === "MENU") {
      if (this.buttonHit(x,y,490,330,300,58)) this.startGame(0);
      if (this.buttonHit(x,y,490,400,300,58)) this.state = "LEVEL_SELECT";
      if (this.buttonHit(x,y,490,470,300,58)) this.state = "INSTRUCTIONS";
      if (this.buttonHit(x,y,490,540,300,58)) this.audio.enabled = !this.audio.enabled;
    } else if (this.state === "LEVEL_SELECT") {
      for (let i = 0; i < 3; i++) {
        if (this.buttonHit(x,y,390+i*170,330,150,80)) this.startGame(i);
      }
      if (this.buttonHit(x,y,490,500,300,58)) this.state = "MENU";
    } else if (["INSTRUCTIONS","PAUSED","LEVEL_COMPLETE","GAME_OVER","VICTORY"].includes(this.state)) {
      if (this.buttonHit(x,y,490,590,300,58)) this.state = "MENU";
      if (this.state === "PAUSED" && this.buttonHit(x,y,490,510,300,58)) this.state = "PLAYING";
      if (this.state === "LEVEL_COMPLETE" && this.buttonHit(x,y,490,510,300,58)) this.startGame(this.levelIndex + 1);
      if (this.state === "GAME_OVER" && this.buttonHit(x,y,490,510,300,58)) this.restartLevel();
    }
  }

  buttonHit(x,y, bx,by,bw,bh) {
    return x >= bx && x <= bx+bw && y >= by && y <= by+bh;
  }

  loop(time) {
    const dt = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;
    this.update(dt);
    this.draw();
    requestAnimationFrame((next) => this.loop(next));
  }

  update(dt) {
    if (this.state !== "PLAYING") return;
    this.timeLeft -= dt;
    this.player.update(dt, { left: 150, right: 520, top: 110, bottom: 610 });
    this.pantograph.update(this.player.pos, this.temperature.factor);
    this.temperature.update(dt);
    this.cuckoo.update(dt);
    for (const pendulum of this.pendulums) pendulum.update(dt);
    if (this.drawing && this.stability > 12) {
      this.blueprint.addTrace(this.pantograph.output);
    }
    this.completion = this.blueprint.completion();
    this.accuracy = this.blueprint.accuracy();

    for (const weight of this.cuckoo.weights) {
      const hit = circleCollision(
        { x: this.pantograph.output.x, y: this.pantograph.output.y, radius: 8 },
        { ...weight, radius: 22 }
      ) || lineCircleHit(this.player.pos, this.pantograph.output, weight, weight.radius);
      if (hit) {
        this.stability = Math.max(0, this.stability - 18 * dt);
        this.pantograph.alignment = Math.max(.82, this.pantograph.alignment - 0.5 * dt);
        this.gameOverReason = "The cuckoo weight disrupted the pantograph linkage.";
      }
    }

    if (this.completion >= 100 && this.accuracy >= this.level.accuracy) {
      this.audio.win();
      if (this.levelIndex === 2) this.state = "VICTORY";
      else this.state = "LEVEL_COMPLETE";
    } else if (this.timeLeft <= 0) {
      this.gameOverReason = "The clock mechanism expired before the blueprint was complete.";
      this.state = "GAME_OVER";
    } else if (this.stability <= 0) {
      this.state = "GAME_OVER";
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 720);
    this.drawAttic(ctx);
    if (this.state === "PLAYING" || this.state === "PAUSED") {
      this.drawGame(ctx);
      this.hud.draw(ctx, this);
      if (this.state === "PAUSED") this.drawPanel("PAUSED", "Clockwork suspended");
    } else if (this.state === "MENU") this.drawMenu();
    else if (this.state === "INSTRUCTIONS") this.drawInstructions();
    else if (this.state === "LEVEL_SELECT") this.drawLevelSelect();
    else if (this.state === "LEVEL_COMPLETE") this.drawLevelComplete();
    else if (this.state === "GAME_OVER") this.drawGameOver();
    else if (this.state === "VICTORY") this.drawVictory();
  }

  drawAttic(ctx) {
    const gradient = ctx.createRadialGradient(640, 360, 80, 640, 360, 720);
    gradient.addColorStop(0, "#57402d");
    gradient.addColorStop(.55, "#2b1b15");
    gradient.addColorStop(1, "#100b09");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "#20130f";
    ctx.fillRect(0, 82, 1280, 638);
    ctx.strokeStyle = "#704c2d";
    ctx.lineWidth = 6;
    for (let x = 40; x < 1280; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 82); ctx.lineTo(x + 35, 720); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(220,174,88,.12)";
    ctx.lineWidth = 2;
    for (let y = 130; y < 720; y += 55) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    }

    ctx.fillStyle = "#c99a45";
    ctx.beginPath(); ctx.arc(640, 82, 20, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#f0cf73";
    ctx.beginPath(); ctx.arc(640, 82, 10, 0, Math.PI*2); ctx.fill();
  }

  drawGame(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(7,8,12,.38)";
    ctx.fillRect(118, 118, 410, 555);
    ctx.fillRect(548, 118, 650, 555);

    ctx.fillStyle = "#1b1714";
    ctx.strokeStyle = "#806134";
    ctx.lineWidth = 5;
    ctx.fillRect(38, 150, 470, 430);
    ctx.strokeRect(38, 150, 470, 430);
    ctx.fillStyle = "#d7c58d";
    ctx.fillRect(62, 174, 422, 382);
    ctx.strokeStyle = "#5a4430";
    ctx.strokeRect(62, 174, 422, 382);

    ctx.strokeStyle = "rgba(65,81,92,.22)";
    ctx.lineWidth = 1;
    for (let x=62; x<484; x+=30) {
      ctx.beginPath(); ctx.moveTo(x,174); ctx.lineTo(x,556); ctx.stroke();
    }
    for (let y=174; y<556; y+=30) {
      ctx.beginPath(); ctx.moveTo(62,y); ctx.lineTo(484,y); ctx.stroke();
    }

    ctx.fillStyle = "#17100d";
    ctx.font = "bold 16px Georgia";
    ctx.fillText("MINIATURE BLUEPRINT", 62, 140);
    ctx.fillText("GIANT WALL SURFACE", 900, 140);

    ctx.fillStyle = "#d2b66f";
    ctx.beginPath();
    ctx.ellipse(273, 365, 45, 55, 0, 0, Math.PI*2);
    ctx.fill();

    this.drawScaledMiniature(ctx);
    this.blueprint.draw(ctx);
    for (const pendulum of this.pendulums) pendulum.draw(ctx);
    this.pantograph.draw(ctx);
    this.cuckoo.draw(ctx);

    if (this.temperature.active) {
      ctx.fillStyle = this.temperature.phase === "EXPANSION" ? "rgba(194,91,45,.18)" : "rgba(75,143,182,.18)";
      ctx.fillRect(548, 118, 650, 555);
    }
    ctx.restore();
  }

  drawScaledMiniature(ctx) {
    ctx.save();
    ctx.strokeStyle = "#536476";
    ctx.lineWidth = 3;
    ctx.setLineDash([8,6]);
    ctx.beginPath();
    const path = this.blueprint.path;
    path.forEach((point, i) => {
      const mx = 62 + (point.x - 560) * .422;
      const my = 174 + (point.y - 160) * 0.42;
      i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  drawMenu() {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(8,7,6,.72)";
    ctx.fillRect(0,82,1280,638);
    ctx.textAlign = "center";
    ctx.fillStyle = "#d3ac58";
    ctx.font = "bold 54px Georgia";
    ctx.fillText("PENDULUM CHIME", 640, 210);
    ctx.fillStyle = "#eadcbb";
    ctx.font = "24px Georgia";
    ctx.fillText("THE CLOCKMAKER'S SURVIVAL", 640, 248);
    this.menuButton(490,330,300,58,"START GAME");
    this.menuButton(490,400,300,58,"LEVEL SELECT");
    this.menuButton(490,470,300,58,"HOW TO PLAY");
    this.menuButton(490,540,300,58,`SOUND ${this.audio.enabled ? "ON" : "OFF"}`);
    ctx.textAlign = "left";
  }

  menuButton(x,y,w,h,label) {
    const ctx=this.ctx;
    ctx.fillStyle="#17110d";
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle="#b58b43";
    ctx.lineWidth=3;
    ctx.strokeRect(x,y,w,h);
    ctx.fillStyle="#eadcbb";
    ctx.font="bold 20px Georgia";
    ctx.textAlign="center";
    ctx.fillText(label,x+w/2,y+h/2+7);
    ctx.textAlign="left";
  }

  drawInstructions() {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.88)";
    ctx.fillRect(0,82,1280,638);
    ctx.fillStyle="#eadcbb";
    ctx.textAlign="center";
    ctx.font="bold 38px Georgia";
    ctx.fillText("HOW TO PLAY",640,170);
    ctx.font="20px Georgia";
    const lines=[
      "WASD or Arrow Keys move the pantograph input.",
      "Mouse drag moves the input point.",
      "Hold SPACE or hold the mouse button to draw.",
      "E changes scale. Q recalibrates. P pauses. R restarts.",
      "Trace the cream blueprint until completion and accuracy meet the level threshold.",
      "Avoid moving cuckoo weights; collisions reduce mechanical stability."
    ];
    lines.forEach((line,i)=>ctx.fillText(line,640,230+i*48));
    this.menuButton(490,590,300,58,"MAIN MENU");
    ctx.textAlign="left";
  }

  drawLevelSelect() {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.88)";
    ctx.fillRect(0,82,1280,638);
    ctx.fillStyle="#eadcbb";
    ctx.textAlign="center";
    ctx.font="bold 38px Georgia";
    ctx.fillText("LEVEL SELECT",640,170);
    LEVELS.forEach((level,i)=>{
      this.menuButton(390+i*170,330,150,80,`LEVEL ${level.id}`);
    });
    ctx.font="18px Georgia";
    ctx.fillText("Silent Clockmaker",465,430);
    ctx.fillText("Thermal Clockwork",640,430);
    ctx.fillText("Cuckoo Survival",815,430);
    this.menuButton(490,500,300,58,"MAIN MENU");
    ctx.textAlign="left";
  }

  drawPanel(title, subtitle) {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.82)";
    ctx.fillRect(390,240,500,240);
    ctx.strokeStyle="#c99a45";
    ctx.lineWidth=4;
    ctx.strokeRect(390,240,500,240);
    ctx.fillStyle="#eadcbb";
    ctx.textAlign="center";
    ctx.font="bold 38px Georgia";
    ctx.fillText(title,640,330);
    ctx.font="20px Georgia";
    ctx.fillText(subtitle,640,375);
    ctx.textAlign="left";
  }

  drawLevelComplete() {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.88)";
    ctx.fillRect(0,82,1280,638);
    ctx.textAlign="center";
    ctx.fillStyle="#eadcbb";
    ctx.font="bold 42px Georgia";
    ctx.fillText("LEVEL COMPLETE",640,220);
    ctx.font="22px Georgia";
    ctx.fillText(`Accuracy: ${this.accuracy.toFixed(1)}%`,640,300);
    ctx.fillText(`Blueprint: ${this.completion.toFixed(1)}%`,640,340);
    this.menuButton(490,510,300,58,"NEXT LEVEL");
    this.menuButton(490,590,300,58,"MAIN MENU");
    ctx.textAlign="left";
  }

  drawGameOver() {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.88)";
    ctx.fillRect(0,82,1280,638);
    ctx.textAlign="center";
    ctx.fillStyle="#d58a48";
    ctx.font="bold 44px Georgia";
    ctx.fillText("MECHANICAL FAILURE",640,220);
    ctx.fillStyle="#eadcbb";
    ctx.font="22px Georgia";
    ctx.fillText(this.gameOverReason,640,310);
    ctx.fillText(`Required accuracy: ${this.level.accuracy}%`,640,350);
    this.menuButton(490,510,300,58,"INSTANT RESTART");
    this.menuButton(490,590,300,58,"MAIN MENU");
    ctx.textAlign="left";
  }

  drawVictory() {
    const ctx=this.ctx;
    ctx.fillStyle="rgba(8,7,6,.88)";
    ctx.fillRect(0,82,1280,638);
    ctx.textAlign="center";
    ctx.fillStyle="#e4c66e";
    ctx.font="bold 48px Georgia";
    ctx.fillText("THE CLOCKMAKER'S ATTESTATION",640,220);
    ctx.fillStyle="#eadcbb";
    ctx.font="24px Georgia";
    ctx.fillText("All three mechanisms are synchronized.",640,310);
    ctx.fillText("You survived the antique attic.",640,350);
    this.menuButton(490,590,300,58,"MAIN MENU");
    ctx.textAlign="left";
  }
}
