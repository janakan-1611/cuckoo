export class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  tone(frequency = 440, duration = 0.12, type = "sine", volume = 0.08) {
    if (!this.enabled) return;
    this.ensure();
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, this.ctx.currentTime + duration);
    oscillator.connect(gain).connect(this.ctx.destination);
    oscillator.start();
    oscillator.stop(this.ctx.currentTime + duration);
  }

  chime() { this.tone(660, .35, "triangle", .06); }
  hit() { this.tone(110, .25, "sawtooth", .07); }
  win() {
    [440, 554, 659].forEach((tone, i) =>
      setTimeout(() => this.tone(tone, .5, "triangle", .07), i * 120));
  }
}
