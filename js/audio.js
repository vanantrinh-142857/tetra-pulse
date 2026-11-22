// ===== MODULE: AUDIO — phát SFX, giọng đọc, loop (HTMLAudio, chạy được cả file://) =====
// API: Audio2.sfx(name), Audio2.voice(id, priority, cooldownS), Audio2.loop(name, on), Audio2.settings, Audio2.stopAll()
(function (root) {
  const VOL = { sfx: 0.55, voice: 0.55, loop: 0.16, heartbeat: 0.35 };
  const MAX_SFX = 4;
  const cache = {}, active = new Set(), loops = {}, lastVoice = {};
  let curVoice = null, curPrio = -1;
  const settings = { sound: true, voice: true, loops: true };

  function base(path) {
    if (!cache[path]) { const a = new Audio(path); a.preload = 'auto'; cache[path] = a; }
    return cache[path];
  }
  function sfx(name, vol) {
    if (!settings.sound) return;
    if (active.size >= MAX_SFX) return;               // tối đa 4 SFX nổi bật cùng lúc
    const a = base('assets/sfx/' + name + '.wav').cloneNode();
    a.volume = vol != null ? vol : VOL.sfx;
    active.add(a);
    const end = () => active.delete(a);
    a.onended = end; a.onerror = end;
    a.play().catch(end);
  }
  // Chỉ một câu thoại một lúc; ưu tiên cao cắt câu thấp; câu trễ thì bỏ
  function voice(id, prio, cooldownS) {
    if (!settings.sound || !settings.voice) return;
    const now = performance.now();
    if (lastVoice[id] && now - lastVoice[id] < (cooldownS || 0) * 1000) return;
    if (curVoice && !curVoice.ended && !curVoice.paused) {
      if (prio <= curPrio) return;
      curVoice.pause();
    }
    lastVoice[id] = now;
    const a = base('assets/voice/' + id + '.wav').cloneNode();
    a.volume = VOL.voice; curVoice = a; curPrio = prio;
    a.play().catch(() => {});
  }
  function loop(name, on) {
    const want = on && settings.sound && settings.loops;
    if (want) {
      if (!loops[name]) {
        const a = new Audio('assets/sfx/' + name + '.wav'); a.loop = true;
        a.volume = name === 'danger_heartbeat' ? VOL.heartbeat : VOL.loop;
        loops[name] = a;
      }
      if (loops[name].paused) loops[name].play().catch(() => {});
    } else if (loops[name] && !loops[name].paused) loops[name].pause();
  }
  function stopAll() {
    Object.keys(loops).forEach(k => loops[k].pause());
    if (curVoice) curVoice.pause();
  }
  root.Audio2 = { sfx, voice, loop, stopAll, settings };
})(window);
