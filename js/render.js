// ===== MODULE: RENDER — vẽ trạng thái game lên canvas 1080×2400. Phụ thuộc: CONFIG, Assets, I18N, FX, PAD =====
// API: Render.init(canvas) · Render.draw(view, now) · Render.showGhost (bật/tắt bóng điểm rơi)
(function (root) {
  const C = root.CONFIG, B = C.BOARD;
  const FALLBACK = { cyan: '#22d3ee', blue: '#3b82f6', purple: '#a855f7', red: '#ef4444', orange: '#f97316', yellow: '#facc15',
    green: '#22c55e', wild: '#f0abfc', garbage: '#64748b', bomb: '#dc2626', beam: '#38bdf8', chrono: '#bae6fd', ghost: 'rgba(255,255,255,.15)' };
  let ctx;
  const img = k => root.Assets.img(k);
  const t = (k, v) => root.I18N.t(k, v);

  function tile(key, x, y, s, alpha) {
    const im = img('tile_' + key);
    if (alpha != null) ctx.globalAlpha = alpha;
    if (im) ctx.drawImage(im, x, y, s, s);
    else { ctx.fillStyle = FALLBACK[key] || '#888'; ctx.fillRect(x + 2, y + 2, s - 4, s - 4); }
    ctx.globalAlpha = 1;
  }
  const cellKey = c => c.s || c.c;
  const px = x => B.x + x * B.cell;
  const py = r => B.y + (r - C.HIDDEN) * B.cell;

  function layer(k) { const im = img('layer_' + k); if (im) ctx.drawImage(im, 0, 0); }

  function text(str, x, y, size, color, weight, align) {
    ctx.font = `${weight || 700} ${size}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color || '#fff';
    ctx.fillText(str, x, y);
  }

  function miniPiece(def, cx, cy, s, dim) {
    if (!def) return;
    const sh = C.SHAPES[def.type][0];
    const xs = sh.map(p => p[0]), ys = sh.map(p => p[1]);
    const w = (Math.max(...xs) - Math.min(...xs) + 1) * s, h = (Math.max(...ys) - Math.min(...ys) + 1) * s;
    const ox = cx - w / 2 - Math.min(...xs) * s, oy = cy - h / 2 - Math.min(...ys) * s;
    sh.forEach(([x, y], i) => {
      const sp = def.special && def.special.idx === i ? def.special.kind : null;
      tile(sp || C.PIECE_COLORS[def.type], ox + x * s, oy + y * s, s, dim ? 0.4 : 1);
    });
  }

  const fmtScore = n => String(n).padStart(6, '0').replace(/(\d{3})(\d{3})$/, '$1 $2');
  const mmss = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  // Bảng đối thủ thu nhỏ, mờ, ở góc trên bên phải sân chơi
  function miniBoard(o) {
    const cs = 11, w = C.COLS * cs, h = C.ROWS * cs, x0 = B.x + 900 - w - 22, y0 = B.y + 10;
    ctx.save(); ctx.globalAlpha = 0.6;
    ctx.fillStyle = 'rgba(2,6,15,.85)'; ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 36);
    for (let r = C.HIDDEN; r < o.board.length; r++) for (let x = 0; x < C.COLS; x++) {
      const c = o.board[r][x]; if (!c) continue;
      ctx.fillStyle = FALLBACK[cellKey(c)] || '#888'; ctx.fillRect(x0 + x * cs, y0 + (r - C.HIDDEN) * cs, cs - 1, cs - 1);
    }
    ctx.strokeStyle = o.danger ? '#ef4444' : '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(x0 - 5, y0 - 5, w + 10, h + 36);
    text(t('vs_label') + ' ' + o.lines, x0 + w / 2, y0 + h + 14, 20, '#e2e8f0', 700);
    ctx.restore();
  }

  const Render = {
    showGhost: false,
    init(canvas) { ctx = canvas.getContext('2d'); },
    phaseKey(v) { return v.fever > 0 ? 'overdrive' : ['warmup', 'acceleration', 'crisis', 'endless'][v.act - 1]; },

    draw(v, now, opp) {
      const [sx, sy] = root.FX.offset();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, C.STAGE_W, C.STAGE_H);
      layer('00_backdrop');
      ctx.save(); ctx.translate(sx, sy);
      ctx.save();                                       // sân chơi thu nhỏ để nhường chỗ cho tay cầm to (Pad.cs)
      const cs = root.Pad.cs; ctx.translate(C.STAGE_W * (1 - cs) / 2, 0); ctx.scale(cs, cs);
      layer('10_board');

      // --- Bảng chơi (cắt theo khung, ẩn 2 hàng trên vạch đỏ) ---
      ctx.save();
      ctx.beginPath(); ctx.rect(B.x, B.y, B.cell * C.COLS, B.cell * C.ROWS); ctx.clip();
      root.FX.draw(ctx, 'under');
      const cl = v.clearing;
      const markSet = cl ? new Set(cl.mark) : null;
      const anim = cl ? Math.max(0, cl.t - C.HITSTOP_MS) / C.CLEAR_ANIM_MS : 0;
      for (let r = C.HIDDEN; r < v.board.length; r++) {
        for (let x = 0; x < C.COLS; x++) {
          const c = v.board[r][x]; if (!c) continue;
          const dying = markSet && markSet.has(x + ',' + r);
          tile(cellKey(c), px(x), py(r), B.cell, dying ? Math.max(0, 1 - anim) : 1);
        }
      }
      if (cl) {
        const fl = img('fx_row');
        cl.rows.forEach(r => {
          ctx.globalAlpha = cl.t < C.HITSTOP_MS ? 1 : Math.max(0, 1 - anim);
          if (fl) ctx.drawImage(fl, B.x, py(r), 900, 90); else { ctx.fillStyle = '#fff'; ctx.fillRect(B.x, py(r), 900, 90); }
          ctx.globalAlpha = 1;
        });
      }
      if (v.piece) {
        if (Render.showGhost && !v.noGhost) v.piece.ghost.forEach(([x, y]) => { if (y >= C.HIDDEN) tile('ghost', px(x), py(y), B.cell); });
        v.piece.cells.forEach(([x, y], i) => {
          if (y < C.HIDDEN) return;
          const sp = v.piece.special && v.piece.special.idx === i ? v.piece.special.kind : null;
          tile(sp || C.PIECE_COLORS[v.piece.type], px(x), py(y), B.cell);
          if (sp) { // nhịp sáng cho ô đặc biệt
            ctx.globalAlpha = 0.25 + 0.2 * Math.sin(now / 120);
            ctx.fillStyle = '#fff'; ctx.fillRect(px(x) + 8, py(y) + 8, B.cell - 16, B.cell - 16);
            ctx.globalAlpha = 1;
          }
        });
      }
      if (v.chrono > 0) { ctx.fillStyle = 'rgba(125,211,252,0.07)'; ctx.fillRect(B.x, B.y, 900, 1800); }
      root.FX.draw(ctx, 'over');
      if (v.incoming > 0) {                              // thanh rác sắp dâng (Đấu Với Máy)
        const h = Math.min(C.ROWS, v.incoming) * B.cell;
        ctx.fillStyle = 'rgba(239,68,68,.85)'; ctx.fillRect(B.x + 900 - 14, B.y + 1800 - h, 14, h);
      }
      if (opp) miniBoard(opp);
      ctx.restore();

      // --- Khung lò + HUD ---
      layer('50_reactor_frame');
      layer('60_hud_panels');
      const ef = img('energy_fill');
      const ratio = v.fever > 0 ? v.fever / C.FEVER_MS : v.energy / 100;
      if (ratio > 0) {
        const w = 458 * ratio;
        if (ef) {
          if (v.fever > 0) { ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 90); }
          ctx.drawImage(ef, 0, 0, w, 20, 302, 240, w, 20); ctx.globalAlpha = 1;
        } else { ctx.fillStyle = '#22d3ee'; ctx.fillRect(302, 240, w, 20); }
      }

      const logo = img('logo_' + root.I18N.lang);
      if (logo) ctx.drawImage(logo, 364, 0, 351, 351 * logo.height / logo.width);
      text(t('hold'), 108, 55, 26, '#fff', 700);
      text(t('next'), 977, 55, 26, '#fff', 700);
      text(t('score'), 540, 90, 20, '#bae6fd', 600);
      text(fmtScore(v.score), 540, 137, 46, '#f8fafc', 700);
      const pk = Render.phaseKey(v);
      text(t(pk), 456, 194, 30, v.fever > 0 ? '#f0abfc' : '#fcd38d', 700);
      text(t('lines') + ' ' + (v.goalLines ? v.lines + '/' + v.goalLines : v.lines), 731, 193, 26, '#fff', 600);
      text((v.timeLeft != null && v.fever > 0 ? '∞' : v.fever > 0 ? Math.ceil(v.fever / 1000) + 's' : Math.floor(v.energy) + '%'), 801, 254, 28, v.fever > 0 ? '#f0abfc' : '#fff', 600);
      miniPiece(v.hold, 108, 140, 34, !v.canHold);
      miniPiece(v.next, 972, 140, 34, false);

      // Dòng trạng thái dưới bảng
      let status = '', sc = '#fca5a5';
      if (v.timeLeft != null) { status = (v.fever > 0 ? t('score_double') + ' · ' : '') + t('time_left', { t: mmss(v.timeLeft) }); sc = v.fever > 0 ? '#f0abfc' : '#fcd38d'; }
      else if (v.fever > 0) { status = t('score_double') + ' · ' + mmss(v.fever); sc = '#f0abfc'; }
      else if (v.chrono > 0) { status = t('chrono') + ' · ' + mmss(v.chrono); sc = '#7dd3fc'; }
      else if (v.garbageLeft != null) status = t('left_rows', { n: v.garbageLeft }) + ' · ' + mmss(v.time);
      else if (v.garbageIn != null) status = t('garbage_in', { label: t('pressure'), t: v.garbagePending ? '00:00' : mmss(v.garbageIn) });
      else status = t('act', { n: v.act }) + ' · ' + mmss(v.time);
      if (status) text(status, 540, 2129, 34, sc, 700);
      // Biểu tượng bổ trợ đang có
      let ix = 110;
      ['minimalist', 'greedy', 'insurance', 'magnet'].forEach(k => {
        if (!v.perks[k]) return;
        const im = img('perk_' + k); if (im) ctx.drawImage(im, ix, 2096, 64, 64);
        ix += 70;
      });
      ctx.restore();
      root.Pad.draw(ctx, { ghost: Render.showGhost, locked: !!v.noGhost, holdOk: v.canHold && !v.noHold,
        curses: v.curses ? Object.keys(v.curses).filter(k => v.curses[k]).map(k => t('curse_' + k + '_s')) : [] });
      ctx.restore();

      // Cận tử: viền đỏ nhịp tim
      if (v.danger && v.mode !== 'over') {
        const dv = img('fx_danger');
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(now / 160);
        if (dv) ctx.drawImage(dv, 0, 0); else { ctx.strokeStyle = 'red'; ctx.lineWidth = 40; ctx.strokeRect(0, 0, 1080, 2400); }
        ctx.globalAlpha = 1;
      }
      ctx.save(); ctx.translate(C.STAGE_W * (1 - cs) / 2, 0); ctx.scale(cs, cs);
      root.FX.draw(ctx, 'top');
      ctx.restore();
    }
  };
  root.Render = Render;
})(window);
