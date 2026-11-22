// ===== MODULE: INPUT — bàn phím + nút cảm ứng (DAS/ARR). Không phụ thuộc engine =====
// API: Input.init(stageEl, onCmd) · Input.update(dt) · Input.reset()
(function (root) {
  const DAS = 170, ARR = 50;
  const CONTROLS = { // manifest.json -> controls
    hold: [12, 2183, 150, 150], left: [185, 2160, 190, 190], right: [395, 2160, 190, 190],
    rotate: [605, 2160, 190, 190], hardDrop: [815, 2150, 245, 245],
    pause: [998, 208, 76, 76]  // nút "II" trên HUD
  };
  let send = () => {}, held = { left: null, right: null };

  function press(dir) { if (held[dir]) return; held[dir] = { t: 0, rep: 0 }; send(dir); }
  function release(dir) { held[dir] = null; }

  const Input = {
    init(stage, onCmd) {
      send = onCmd;
      // Phím máy tính: mũi tên hoặc WASD; Enter / 1-3 dùng cho menu và chọn thẻ
      const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], DOWN = ['ArrowDown', 'KeyS'];
      const keymap = { ArrowUp: 'rotate', KeyW: 'rotate', KeyX: 'rotate', KeyZ: 'rotateCCW', Space: 'hardDrop', KeyC: 'hold',
        ShiftLeft: 'hold', ShiftRight: 'hold', KeyP: 'pause', Escape: 'pause',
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
      Object.keys(CONTROLS).forEach(k => {
        const [x, y, w, h] = CONTROLS[k];
        const b = document.createElement('div');
        b.className = 'ctl'; b.dataset.ctl = k;
        Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
        const down = e => {
          e.preventDefault(); b.classList.add('down');
          if (k === 'left' || k === 'right') press(k); else send(k);
        };
        const up = e => { e.preventDefault(); b.classList.remove('down'); if (k === 'left' || k === 'right') release(k); };
        b.addEventListener('pointerdown', down);
        b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
        stage.appendChild(b);
      });
    },
    update(dt) {
      ['left', 'right'].forEach(d => {
        const h = held[d]; if (!h) return;
        h.t += dt;
        while (h.t >= DAS + h.rep * ARR) { h.rep++; send(d); }
      });
    },
    reset() { held.left = held.right = null; send('softOff'); }
  };
  root.Input = Input;
})(window);
