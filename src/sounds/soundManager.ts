class SoundManager {
  private ctx: AudioContext | null = null;
  enabled = true;

  init() {
    try { this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch {}
  }

  private resume() {
    if (this.ctx?.state === 'suspended') this.ctx.resume();
  }

  play(type: 'click' | 'error' | 'hint' | 'win') {
    if (!this.enabled || !this.ctx) return;
    this.resume();
    const c = this.ctx, now = c.currentTime;
    const osc = c.createOscillator(), gain = c.createGain();
    osc.connect(gain); gain.connect(c.destination);

    if (type === 'click') {
      osc.frequency.value = 4200; osc.type = 'square';
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.start(now); osc.stop(now + 0.04);
      const o2 = c.createOscillator(), g2 = c.createGain();
      o2.connect(g2); g2.connect(c.destination);
      o2.frequency.value = 1400; o2.type = 'sine';
      g2.gain.setValueAtTime(0.03, now + 0.005);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      o2.start(now + 0.003); o2.stop(now + 0.035);
    } else if (type === 'error') {
      osc.frequency.value = 200; osc.type = 'square';
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'hint') {
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.setValueAtTime(700, now + 0.1);
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => {
        const o2 = c.createOscillator(), g2 = c.createGain();
        o2.connect(g2); g2.connect(c.destination);
        o2.frequency.value = f; o2.type = 'sine';
        g2.gain.setValueAtTime(0.08, now + i * 0.15);
        g2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.3);
        o2.start(now + i * 0.15); o2.stop(now + i * 0.15 + 0.3);
      });
    }
  }

  suspend() {
    if (this.ctx?.state === 'running') this.ctx.suspend().catch(() => {});
  }

  resumeCtx() {
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

export const sound = new SoundManager();
