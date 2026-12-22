/* 短片配乐：108 BPM，八分音符为一步，四小节一轮。 */
window.BGM = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const step = 60 / 108 / 2, volume = 0.125;
  const chords = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]];
  const scale = [60, 62, 64, 67, 69, 72, 74, 76];
  const tune = [
    [2, 3, null, 5, 4, null, 3, 2],
    [1, null, 3, 4, null, 6, 5, null],
    [4, 2, null, 4, 5, null, 7, 5],
    [4, null, 3, 2, null, 1, 0, null]
  ];
  let ctx, noise, master, timer, fade, next, index, on = false;
  const voices = new Map();

  // 每个声部只保留到尾音结束。提前停止时也走同一条断开路径。
  function note(at, midi, peak, length) {
    const env = ctx.createGain();
    let src, filter;
    if (midi == null) {
      src = ctx.createBufferSource();
      src.buffer = noise;
      filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 5400;
      src.connect(filter).connect(env);
    } else {
      src = ctx.createOscillator();
      src.type = midi < 60 ? 'sine' : 'triangle';
      src.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      src.connect(env);
    }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0005, at + length);
    env.connect(master);
    const release = () => {
      src.onended = null;
      src.disconnect();
      if (filter) filter.disconnect();
      env.disconnect();
      voices.delete(src);
    };
    voices.set(src, release);
    src.onended = release;
    src.start(at);
    src.stop(at + length);
  }

  function score(n, at) {
    const bar = Math.floor(n / 8) % 4, beat = n % 8, chord = chords[bar];
    // 每轮在弱拍换一个邻音，保留句末的落音。
    const variant = (Math.floor(n / 32) * 5 + bar * 3 + 1) % 7;
    const pitch = tune[bar][beat];
    if (pitch != null) {
      const shift = beat % 2 && variant < 4 ? (variant % 2 ? 1 : -1) : 0;
      note(at, scale[pitch + shift], 1.35, 0.86);
    }
    if (beat % 2) note(at, chord[beat === 5 ? 2 : 0], 1.25, 0.8);
    if (beat === 0 || beat === 4) chord.forEach((m, j) => note(at + j * 0.014, m + 12, 0.34, 0.63));
    note(at, null, beat % 2 ? 0.1 : 0.05, 0.085);
  }

  function schedule() {
    if (!on) return;
    const now = ctx.currentTime;
    if (next < now) next = now;   // 主线程忙时不补发积压音符
    while (next < now + 0.15) {
      score(index++, next);
      next += step;
    }
    timer = setTimeout(schedule, 25);
  }

  function releaseAll() {
    clearTimeout(fade);
    for (const [src, release] of voices) {
      src.stop();
      release();
    }
    master.disconnect();
    master = null;
  }

  function stop(fadeMs = 350) {
    if (!master) return;
    if (!on && fadeMs > 0) return;
    on = false;
    clearTimeout(timer);
    if (fadeMs <= 0 || ctx.state !== 'running') return releaseAll();
    master.gain.setTargetAtTime(0, ctx.currentTime, fadeMs / 6000);
    fade = setTimeout(releaseAll, fadeMs);
  }

  function start() {
    if (!AudioCtx || document.hidden || on) return;
    if (master) releaseAll();
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioCtx();
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.1), ctx.sampleRate);
        const data = noise.getChannelData(0);
        let seed = 108;
        for (let i = 0; i < data.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          data[i] = seed / 2147483648 - 1;
        }
      }
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      on = true;
      if (ctx.state !== 'running') {
        const current = master;
        ctx.resume().catch(() => { if (current === master) stop(0); });
      }
      index = 0;
      next = ctx.currentTime + 0.02;
      schedule();
    } catch { stop(0); }
  }

  function duck(level) {
    if (!on || !Number.isFinite(level)) return;
    master.gain.setTargetAtTime(volume * Math.min(1, Math.max(0, level)), ctx.currentTime, 0.045);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(0); });
  return { start, stop, duck, get isOn() { return on; }, unavailable: !AudioCtx };
})();
