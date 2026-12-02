// ===== MODULE: DIRECTOR — ánh xạ sự kiện engine -> âm thanh + hiệu ứng (theo EVENT_MAP.csv). Phụ thuộc: CONFIG, Audio2, FX, I18N =====
// API: Director.handle(event, view) · Director.frame(view) · Director.reset()
(function (root) {
  const C = root.CONFIG, B = C.BOARD;
  const A = () => root.Audio2, F = () => root.FX, t = k => root.I18N.t(k);
  const cx = x => B.x + x * B.cell + B.cell / 2;
  const cy = r => B.y + (r - C.HIDDEN) * B.cell + B.cell / 2;
  let dangerOn = false;

  const H = {
    SPAWN_NORMAL: () => A().sfx('spawn_normal', 0.25),
    SPAWN_SPECIAL: () => { A().sfx('spawn_special'); A().voice('en_special_spawn', 1, 20); },
    MOVE: () => A().sfx('move', 0.3),
    ROTATE: () => A().sfx('rotate', 0.4),
    HOLD: () => A().sfx('hold'),
    LOCK: () => A().sfx('lock', 0.4),
    HARD_DROP: e => {
      A().sfx('hard_drop');
      const xs = e.cells.map(c => c[0]), ys = e.cells.map(c => c[1]);
      F().play('hard_drop', (cx(Math.min(...xs)) + cx(Math.max(...xs))) / 2, cy(Math.max(...ys)), 400, 400);
      F().shake(5, 90);
    },
    WILD_FILL: e => { A().sfx('wild_fill'); A().voice('en_wild_fill', 2, 5); F().play('wild', cx(e.x), cy(e.y), 220, 220); F().banner('wild'); },
    BOMB_TRIGGER: e => { A().sfx('bomb_explode'); A().voice('en_bomb', 3, 5); F().play('bomb', cx(e.x), cy(e.y), 360, 360, { delay: C.HITSTOP_MS }); F().banner('bomb'); F().shake(16, 300); },
    BEAM_TRIGGER: e => { A().sfx('beam_fire'); A().voice('en_beam', 3, 5); F().play('beam', cx(e.x), 1180, 180, 1800, { delay: C.HITSTOP_MS }); F().banner('beam'); },
    CHRONO_START: e => {
      if (e.fresh) { A().sfx('chrono_enter'); A().voice('en_chrono_start', 4, 8); F().banner('chrono'); }
      F().sustain('chrono', true, 540, 1180, 720, 720); A().loop('chrono_loop', true);
    },
    CHRONO_END: () => { A().sfx('chrono_exit'); A().voice('en_chrono_end', 2, 8); F().sustain('chrono', false); A().loop('chrono_loop', false); },
    LINE_CLEAR: e => {
      const mid = e.rows.reduce((s, r) => s + cy(r), 0) / e.rows.length;
      if (e.quad) {
        setTimeout(() => { A().sfx('line_clear_4'); }, C.HITSTOP_MS);
        A().voice('en_quad', 5, 3);
        F().play('quad_clear', 540, mid, 900, 360, { delay: C.HITSTOP_MS }); F().banner('quad_clear'); F().shake(12, 260);
      } else {
        A().sfx('line_clear_' + e.count);
        e.rows.forEach(r => F().play('line_clear', 540, cy(r), 900, 90, { delay: C.HITSTOP_MS }));
      }
      if (e.combo >= 2) {
        A().sfx('combo_0' + Math.min(8, e.combo - 1));   // Đồ–Rê–Mi… tăng dần theo chuỗi
        F().play('combo', 800, 525, 300, 300, { layer: 'top' });
        F().text(t('combo') + ' ×' + e.combo, 800, 525, '#fde68a', 50);
        if (e.combo >= 4) { A().voice('en_combo', 3, 10); F().banner('combo'); }
      }
      F().text('+' + e.gained.toLocaleString('vi-VN'), 540, mid, '#fff', 60);
    },
    COMBO_BREAK: e => { if (e.combo >= 2) A().sfx('combo_break', 0.4); },
    MINIMALIST_BONUS: () => A().sfx('minimalist_bonus'),
    GREEDY_BONUS: () => A().sfx('greedy_bonus'),
    ENERGY_FULL: () => A().sfx('energy_full'),
    FEVER_START: () => {
      A().sfx('fever_start'); A().voice('en_fever_start', 5, 15); F().banner('fever');
      F().sustain('fever', true, 540, 1180, 800, 800); A().loop('fever_loop', true); F().shake(8, 200);
    },
    FEVER_END: () => { A().sfx('fever_end'); A().voice('en_fever_end', 3, 15); F().sustain('fever', false); A().loop('fever_loop', false); },
    PERK_OFFER: () => { A().sfx('perk_offer'); A().voice('en_perk_offer', 4, 10); },
    PERK_SELECTED: () => { A().sfx('perk_select'); A().voice('en_perk_select', 3, 3); F().play('perk_select', 540, 1150, 520, 520, { layer: 'top' }); F().banner('perk_select'); },
    MAGNET_PULL: e => { A().sfx('magnet_pull'); A().voice('en_magnet', 1, 15); F().play('magnet_pull', cx(e.to + 1.5), 1540, 600, 600); },
    INSURANCE_TRIGGER: () => { A().sfx('insurance_purge'); A().voice('en_insurance', 6, 30); F().play('insurance', 540, 505, 900, 500, { essential: true }); F().banner('insurance'); F().shake(14, 300); },
    GARBAGE_WARNING: () => { A().sfx('garbage_warning'); A().voice('en_garbage_warning', 4, 30); F().text(t('pressure'), 540, 1900, '#fca5a5', 56); },
    GARBAGE_RISE: () => { A().sfx('garbage_rise'); A().voice('en_garbage_rise', 3, 30); F().play('garbage_rise', 540, 1940, 900, 280); F().banner('garbage_rise'); F().shake(10, 220); },
    SPEED_UP: () => A().sfx('speed_up', 0.4),
    ACT_CHANGE: e => F().text(root.I18N.t('act', { n: e.act }) + ' · ' + t(['warmup', 'acceleration', 'crisis', 'endless'][e.act - 1]), 540, 1000, '#fcd38d', 64),
    ATTACK: e => F().text('▶ +' + e.n, 540, 820, '#fca5a5', 52),
    CURSE: e => { A().sfx('garbage_warning'); F().text('☠ ' + t('curse_' + e.curse), 540, 900, '#fca5a5', 54); },
    GAME_OVER: e => {
      A().loop('fever_loop', false); A().loop('chrono_loop', false); A().loop('danger_heartbeat', false);
      if (e.result === 'win' || e.result === 'time') {               // kết thúc tốt: không dùng hiệu ứng thua
        A().sfx('ui_confirm'); F().shake(6, 200); F().text(t(e.result === 'win' ? 'res_win' : 'res_time'), 540, 1150, '#fcd38d', 90);
        return;
      }
      A().sfx('game_over'); A().voice('en_game_over', 7, 10);
      F().play('game_over', 540, 1150, 720, 720, { layer: 'top', essential: true }); F().banner('game_over'); F().shake(18, 500);
    }
  };

  const Director = {
    handle(e) { const f = H[e.type]; if (f) f(e); },
    // Trạng thái liên tục: cận tử
    frame(v) {
      const d = v.danger && v.mode !== 'over';
      if (d !== dangerOn) { dangerOn = d; A().loop('danger_heartbeat', d); if (d) A().voice('vo_danger', 4, 20); }
    },
    reset() { dangerOn = false; ['fever_loop', 'chrono_loop', 'danger_heartbeat'].forEach(k => A().loop(k, false)); }
  };
  root.Director = Director;
})(window);
