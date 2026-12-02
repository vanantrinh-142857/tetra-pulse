// ===== MODULE: INPUT — bàn phím + tay cầm cảm ứng (DAS/ARR). Không phụ thuộc engine. Phụ thuộc: PAD =====
// API: Input.init(stageEl, onCmd) · Input.update(dt) · Input.reset() · Input.layout() · Input.vibrate (bool)
(function (root) {
  const DAS = 170, ARR = 50;
  const PAUSE = [998, 208, 76, 76];                 // nút "II" trên HUD (toạ độ gốc, trước khi thu nhỏ sân chơi); các nút còn lại do PAD quản lý
  let pauseEl = null;
  const DIRS = ['left', 'right', 'up', 'down'];
  let send = () => {}, held = { left: null, right: null };

  function press(dir) { if (held[dir]) return; held[dir] = { t: 0, rep: 0 }; send(dir); }
  function release(dir) { held[dir] = null; }

  // ---- Tay cầm: một lớp chạm phủ vùng dưới, theo dõi từng ngón (đa chạm) ----
  const ptr = new Map();                                   // pointerId -> tên nút đang giữ
  const heldBy = name => { for (const v of ptr.values()) if (v === name) return true; return false; };
  function buzz(ms) { if (Input.vibrate && navigator.vibrate) navigator.vibrate(ms); }
  function padOn(name) {
    root.Pad.setDown(name, true);
    buzz(name === 'rotate' ? 14 : 8);
    if (name === 'left' || name === 'right') press(name);
    else if (name === 'down') send('softOn');
    else send(name === 'up' ? 'hardDrop' : name);
  }
  function padOff(name) {
    if (heldBy(name)) return;                              // ngón khác vẫn đang giữ cùng nút
    root.Pad.setDown(name, false);
    if (name === 'left' || name === 'right') release(name);
    else if (name === 'down') send('softOff');
  }
  function initPad(stage) {
    const el = document.createElement('div');
    el.id = 'pad';
    Object.assign(el.style, { position: 'absolute', left: '0', top: '1700px', width: '1080px', height: '700px', touchAction: 'none' });
    const at = e => {
      const r = stage.getBoundingClientRect();
      return root.Pad.hit((e.clientX - r.left) / r.width * 1080, (e.clientY - r.top) / r.height * 2400);
    };
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* không bắt buộc */ }
      const c = at(e); if (!c) return;
      ptr.set(e.pointerId, c); padOn(c);
    });
    el.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId)) return;
      const old = ptr.get(e.pointerId);
      if (old !== 'none' && !DIRS.includes(old)) return;   // chỉ chữ thập mới cho trượt ngón sang hướng khác
      let c = at(e); if (c && !DIRS.includes(c)) c = null;
      if (c === old) return;
      ptr.set(e.pointerId, c || 'none');
      if (old !== 'none') padOff(old);
      if (c) padOn(c);
    });
    const end = e => {
      if (!ptr.has(e.pointerId)) return;
      const old = ptr.get(e.pointerId); ptr.delete(e.pointerId);
      if (old !== 'none') padOff(old);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    stage.appendChild(el);
  }

  const Input = {
    init(stage, onCmd) {
      send = onCmd;
      // Phím máy tính: mũi tên hoặc WASD; Enter / 1-3 dùng cho menu và chọn thẻ
      const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], DOWN = ['ArrowDown', 'KeyS'];
      const keymap = { ArrowUp: 'rotate', KeyW: 'rotate', KeyX: 'rotate', KeyZ: 'rotateCCW', Space: 'hardDrop', KeyC: 'hold',
        ShiftLeft: 'hold', ShiftRight: 'hold', KeyP: 'pause', Escape: 'pause', KeyG: 'ghost',
        Enter: 'enter', NumpadEnter: 'enter', Digit1: 'ui1', Digit2: 'ui2', Digit3: 'ui3', Numpad1: 'ui1', Numpad2: 'ui2', Numpad3: 'ui3' };
      root.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;     // giữ nguyên phím tắt của trình duyệt (Ctrl+R, F5…)
        if (LEFT.includes(e.code)) { press('left'); e.preventDefault(); return; }
        if (RIGHT.includes(e.code)) { press('right'); e.preventDefault(); return; }
        if (DOWN.includes(e.code)) { if (!e.repeat) send('softOn'); e.preventDefault(); return; }
        if (keymap[e.code] && !e.repeat) { send(keymap[e.code]); e.preventDefault(); }
      });
      root.addEventListener('keyup', e => {
        if (LEFT.includes(e.code)) release('left');
        if (RIGHT.includes(e.code)) release('right');
        if (DOWN.includes(e.code)) send('softOff');
      });
      root.addEventListener('blur', () => Input.reset());
      const b = pauseEl = document.createElement('div');
      b.className = 'ctl'; b.dataset.ctl = 'pause';
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); send('pause'); });
      const up = e => { e.preventDefault(); b.classList.remove('down'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
      stage.appendChild(b);
      Input.layout();
      initPad(stage);
    },
    vibrate: true,
    // Đặt lại vùng bấm nút Pause theo tỉ lệ thu nhỏ của sân chơi; mở rộng 24 px mỗi phía cho dễ bấm
    layout() {
      if (!pauseEl) return;
      const cs = root.Pad.cs, [x, y, w, h] = PAUSE, m = 24;
      Object.assign(pauseEl.style, { left: (1080 * (1 - cs) / 2 + x * cs - m) + 'px', top: (y * cs - m) + 'px', width: (w * cs + 2 * m) + 'px', height: (h * cs + 2 * m) + 'px' });
    },
    update(dt) {
      ['left', 'right'].forEach(d => {
        const h = held[d]; if (!h) return;
        h.t += dt;
        while (h.t >= DAS + h.rep * ARR) { h.rep++; send(d); }
      });
    },
    reset() {
      held.left = held.right = null; send('softOff');
      ptr.clear(); ['left', 'right', 'up', 'down', 'rotate', 'hold', 'ghost'].forEach(n => root.Pad.setDown(n, false));
    }
  };
  root.Input = Input;
})(window);
