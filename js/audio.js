/**
 * PixelPal WebAudio Tactile & 8-Bit Chiptune Synth Engine
 * Zero external audio assets — pure instant WebAudio synthesis.
 */
(function () {
  let audioCtx = null;

  function getCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playClickTune(tune = 'mechanical', volume = 0.45) {
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(volume, now);
    master.connect(ctx.destination);

    switch (tune) {
      case 'mascot': {
        // Cheerful 4-note PixelPal robot chirp arpeggio
        const notes = [587.33, 783.99, 987.77, 1174.66];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const t = now + i * 0.045;
          osc.type = i % 2 === 0 ? 'square' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.22, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
          osc.connect(g);
          g.connect(master);
          osc.start(t);
          osc.stop(t + 0.06);
        });
        break;
      }

      case 'bubble': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.exponentialRampToValueAtTime(820, now + 0.085);
        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.75, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }

      case 'arcade': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const start = now + idx * 0.03;
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, start);
          g.gain.setValueAtTime(0.22, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.038);
          osc.connect(g);
          g.connect(master);
          osc.start(start);
          osc.stop(start + 0.042);
        });
        break;
      }

      case 'cyber': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1320, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.075);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.082);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.088);
        break;
      }

      case 'mechanical':
      default: {
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(1700, now);
        clickOsc.frequency.exponentialRampToValueAtTime(230, now + 0.022);
        clickGain.gain.setValueAtTime(0.7, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        clickOsc.connect(clickGain);
        clickGain.connect(master);
        clickOsc.start(now);
        clickOsc.stop(now + 0.028);

        const thockOsc = ctx.createOscillator();
        const thockGain = ctx.createGain();
        thockOsc.type = 'sine';
        thockOsc.frequency.setValueAtTime(185, now + 0.005);
        thockOsc.frequency.exponentialRampToValueAtTime(72, now + 0.048);
        thockGain.gain.setValueAtTime(0.55, now + 0.005);
        thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
        thockOsc.connect(thockGain);
        thockGain.connect(master);
        thockOsc.start(now + 0.005);
        thockOsc.stop(now + 0.056);
        break;
      }
    }
  }

  window.PixelPalAudio = { playClickTune };
})();
