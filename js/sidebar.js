// ===== MODULE: SIDEBAR — cột bên cho màn hình rộng (máy tính): bảng phím sáng khi bấm + quảng cáo. Phụ thuộc: I18N, Promo =====
// API: Sidebar.layout(stageLeftPx, stageWidthPx) · Sidebar.render()
(function (root) {
  const t = k => root.I18N.t(k);
  const L = document.createElement('div'), R = document.createElement('div');
  L.id = 'side-l'; R.id = 'side-r'; L.className = R.className = 'side';
  document.body.append(L, R);
  let caps = {};

  // [phím hiển thị, các KeyboardEvent.code] ; chuỗi '/' = dấu phân cách
  const ROWS = [
    [[['←', 'ArrowLeft'], ['A', 'KeyA'], '/', ['→', 'ArrowRight'], ['D', 'KeyD']], 'kp_move'],
    [[['↑', 'ArrowUp'], ['W', 'KeyW'], ['X', 'KeyX']], 'kp_rotate'],
    [[['Z', 'KeyZ']], 'kp_rotate_back'],
    [[['G', 'KeyG']], 'kp_ghost'],
    [[['↓', 'ArrowDown'], ['S', 'KeyS']], 'kp_soft'],
    [[['SPACE', 'Space']], 'kp_hard'],
    [[['C', 'KeyC'], ['SHIFT', 'ShiftLeft ShiftRight']], 'kp_hold'],
    [[['P', 'KeyP'], ['ESC', 'Escape']], 'kp_pause'],
    [[['ENTER', 'Enter NumpadEnter']], 'kp_enter'],
    [[['1', 'Digit1 Numpad1'], ['2', 'Digit2 Numpad2'], ['3', 'Digit3 Numpad3']], 'kp_perk']
  ];

  function render() {
    L.innerHTML = `<div class="kp"><h3>${t('kp_title')}</h3>` + ROWS.map(([items, label]) =>
      `<div class="krow"><span class="caps">${items.map(i => typeof i === 'string' ? `<i>${i}</i>` : `<b data-k="${i[1]}">${i[0]}</b>`).join('')}</span><em>${t(label)}</em></div>`
    ).join('') + '</div>';
    R.innerHTML = root.Promo.html('promo-side');
    caps = {};
    L.querySelectorAll('[data-k]').forEach(el => el.dataset.k.split(' ').forEach(c => (caps[c] = caps[c] || []).push(el)));
  }

  const mark = (e, on) => (caps[e.code] || []).forEach(el => el.classList.toggle('on', on));
  addEventListener('keydown', e => mark(e, true));
  addEventListener('keyup', e => mark(e, false));
  addEventListener('blur', () => L.querySelectorAll('.on').forEach(el => el.classList.remove('on')));

  const Sidebar = {
    render,
    // Chỉ hiện khi mỗi bên còn trống ≥ 250px; ngược lại ẩn (điện thoại)
    layout(left, stageW) {
      const wide = left >= 250;
      document.body.classList.toggle('wide', wide);
      if (!wide) return;
      const w = Math.min(340, left - 32);
      L.style.width = R.style.width = w + 'px';
      L.style.left = (left - w - 16) + 'px';
      R.style.left = (left + stageW + 16) + 'px';
    }
  };
  root.Sidebar = Sidebar;
  root.I18N.onChange(render);
  render();
})(window);
