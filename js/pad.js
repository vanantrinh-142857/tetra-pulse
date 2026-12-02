// ===== MODULE: PAD — tay cầm cảm ứng: hình vẽ (canvas) + vùng chạm. Phụ thuộc: I18N =====
// API: Pad.hit(x, y) -> tên nút | null · Pad.setDown(name, on) · Pad.draw(ctx, state)
// Tên nút: left right up down rotate rotateCCW hold ghost.  Tọa độ theo sân khấu 1080×2400.
// Vùng chạm CỐ Ý lớn hơn hình vẽ: trên điện thoại nút 76 px chỉ còn ~27 px, quá nhỏ để bấm.
(function (root) {
  const t = k => root.I18N.t(k);
  const TOP = 2150;                                   // mép trên vùng tay cầm
  const DPAD = { x: 250, y: 2266, dead: 26 };         // tâm chữ thập, bán kính vùng chết
  const ACTIONS = {                                   // nút tròn bên phải: tâm + bán kính vẽ
    hold: { x: 778, y: 2212, r: 42 },
    rotate: { x: 925, y: 2262, r: 62 },
    rotateCCW: { x: 800, y: 2326, r: 46 }
  };
  const PILL = { x: 425, y: 2262, w: 230, h: 64 };    // nút bật/tắt điểm rơi
  const REACH = 42;                                   // chạm cách mép nút tối đa bấy nhiêu px vẫn tính
  const down = {};

  function hit(x, y) {
    if (y < TOP) return null;
    if (x >= PILL.x - 20 && x <= PILL.x + PILL.w + 20 && y >= PILL.y - 20 && y <= PILL.y + PILL.h + 40) return 'ghost';
    if (x < 400) {
      const dx = x - DPAD.x, dy = y - DPAD.y;
      if (Math.hypot(dx, dy) < DPAD.dead) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    }
    if (x < 690) return null;
    let best = null, bd = Infinity;                   // nút gần nhất (chia vùng kiểu Voronoi)
    for (const k in ACTIONS) {
      const a = ACTIONS[k], d = Math.hypot(x - a.x, y - a.y);
      if (d < bd) { bd = d; best = k; }
    }
    return bd <= ACTIONS[best].r + REACH ? best : null;
  }

  function pill(ctx, x, y, w, h) {
    const r = h / 2;
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function grad(ctx, cx, cy, r, c0, c1) {
    const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, c0); g.addColorStop(1, c1); return g;
  }
  function label(ctx, s, x, y, color, size, align) {
    ctx.font = `800 ${size || 19}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  // Nút tròn: viền đồng (hoặc xanh ngọc cho nút chính); đang bấm thì co lại và sáng hơn
  function round(ctx, name, teal, dim) {
    const a = ACTIONS[name], on = !!down[name], r = a.r * (on ? 0.94 : 1);
    ctx.save();
    if (dim) ctx.globalAlpha = 0.4;
    if (teal) { ctx.shadowColor = 'rgba(45,212,191,.7)'; ctx.shadowBlur = on ? 26 : 16; }
    ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    ctx.fillStyle = teal ? grad(ctx, a.x, a.y, r, on ? '#99f6e4' : '#5eead4', '#0f766e') : grad(ctx, a.x, a.y, r, on ? '#6b7080' : '#4b4f5a', '#16181f');
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.strokeStyle = teal ? '#99f6e4' : '#d97706'; ctx.stroke();
    ctx.restore();
  }
  function arrow(ctx, x, y, r, ccw) {                 // mũi tên xoay tròn; ccw = lật gương
    ctx.save(); ctx.translate(x, y); if (ccw) ctx.scale(-1, 1);
    ctx.lineWidth = r * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, -1.9, 3.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.32, -r * 1.12); ctx.lineTo(r * 1.0, -r * 0.1); ctx.lineTo(-r * 0.05, -r * 0.18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw(ctx, st) {
    st = st || {};
    ctx.save();
    // khay nền mờ dần lên trên
    const tray = ctx.createLinearGradient(0, TOP - 4, 0, TOP + 24);
    tray.addColorStop(0, 'rgba(5,8,16,0)'); tray.addColorStop(1, 'rgba(5,8,16,.92)');
    ctx.fillStyle = tray; ctx.fillRect(0, TOP - 4, 1080, 2400 - TOP + 4);

    // --- chữ thập ---
    const cross = new Path2D('M212 2162h76v66h66v76h-66v66h-76v-66h-66v-76h66z');
    const dg = ctx.createLinearGradient(0, 2162, 0, 2370); dg.addColorStop(0, '#3a3d48'); dg.addColorStop(1, '#14161c');
    ctx.shadowColor = 'rgba(251,146,60,.55)'; ctx.shadowBlur = 14;
    ctx.fillStyle = dg; ctx.fill(cross); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = '#d97706'; ctx.stroke(cross);
    ctx.beginPath(); ctx.arc(250, 2266, 26, 0, Math.PI * 2); ctx.fillStyle = '#0b0d12'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#52525b'; ctx.stroke();
    const tri = (d, pts) => { ctx.fillStyle = down[d] ? '#ffffff' : '#fde7c8'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.lineTo(pts[2], pts[3]); ctx.lineTo(pts[4], pts[5]); ctx.closePath(); ctx.fill(); };
    tri('up', [250, 2186, 228, 2216, 272, 2216]);
    tri('down', [250, 2346, 228, 2316, 272, 2316]);
    tri('left', [170, 2266, 200, 2244, 200, 2288]);
    tri('right', [330, 2266, 300, 2244, 300, 2288]);
    label(ctx, '↑ ' + t('pad_up'), 84, 2178, '#fde7c8');
    label(ctx, '↓ ' + t('pad_down'), 84, 2352, '#fde7c8');

    // --- nút hành động ---
    round(ctx, 'hold', false, st.holdOk === false);
    ctx.save(); if (st.holdOk === false) ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#fde7c8';
    [[760, 2195], [779, 2195], [779, 2214]].forEach(([x, y]) => { ctx.beginPath(); ctx.rect(x, y, 16, 16); ctx.fill(); });
    ctx.restore();
    round(ctx, 'rotate', true);
    ctx.strokeStyle = ctx.fillStyle = '#ecfeff'; arrow(ctx, ACTIONS.rotate.x, ACTIONS.rotate.y, 27, false);
    round(ctx, 'rotateCCW', false);
    ctx.strokeStyle = ctx.fillStyle = '#fde7c8'; arrow(ctx, ACTIONS.rotateCCW.x, ACTIONS.rotateCCW.y, 21, true);
    label(ctx, t('hold'), 698, 2202, st.holdOk === false ? '#64748b' : '#fcd38d');
    label(ctx, t('rotate_back'), 706, 2318, '#fcd38d');
    label(ctx, t('rotate'), 925, 2346, '#99f6e4');

    // --- nút điểm rơi + thông tin lời nguyền ---
    const on = !!down.ghost;
    pill(ctx, PILL.x, PILL.y + (on ? 2 : 0), PILL.w, PILL.h);
    const pg = ctx.createLinearGradient(0, PILL.y, 0, PILL.y + PILL.h); pg.addColorStop(0, on ? '#6b7080' : '#4b4f5a'); pg.addColorStop(1, '#16181f');
    ctx.fillStyle = pg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#d97706'; ctx.stroke();
    const lit = st.ghost && !st.locked;
    ctx.beginPath(); ctx.arc(PILL.x + 37, PILL.y + 32, 11, 0, Math.PI * 2); ctx.fillStyle = st.locked ? '#ef4444' : lit ? '#2dd4bf' : '#475569'; ctx.fill();
    label(ctx, t('pad_ghost'), PILL.x + 65, PILL.y + 26, '#e2e8f0', 21, 'left');
    label(ctx, st.locked ? t('locked') : lit ? t('on') : t('off'), PILL.x + 65, PILL.y + 50, st.locked ? '#fca5a5' : lit ? '#5eead4' : '#94a3b8', 19, 'left');
    (st.curses || []).slice(0, 4).forEach((s, i) => label(ctx, s, 540, 2178 + i * 22, '#fca5a5', 19));
    ctx.restore();
  }

  root.Pad = { hit, draw, setDown(name, on) { down[name] = !!on; }, TOP };
})(window);
