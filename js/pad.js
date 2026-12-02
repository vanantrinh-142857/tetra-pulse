// ===== MODULE: PAD — tay cầm cảm ứng: hình vẽ (canvas) + vùng chạm. Phụ thuộc: I18N =====
// API: Pad.setLayout(size, hand) · Pad.hit(x, y) -> tên nút | null · Pad.setDown(name, on) · Pad.draw(ctx, state)
//      Pad.cs (tỉ lệ thu nhỏ sân chơi) · Pad.top (mép trên vùng tay cầm) · Pad.SIZES
// Tên nút: left right up down rotate hold ghost.  Tọa độ theo sân khấu 1080×2400.
// Cỡ tay cầm: S = như cũ · L = sân chơi 90%, nút to · XL = sân chơi 84%, nút to hơn.
// Xoay ngược không còn nút cảm ứng (dùng phím Z trên bàn phím). Vùng chạm CỐ Ý lớn hơn hình vẽ.
(function (root) {
  const t = k => root.I18N.t(k);
  const SIZES = {
    S: { cs: 1, arm: 76, rot: 62, hold: 42 },
    L: { cs: 0.90, arm: 124, rot: 105, hold: 66 },
    XL: { cs: 0.84, arm: 150, rot: 125, hold: 80 }
  };
  const REACH = 48;                                   // chạm cách mép nút tối đa bấy nhiêu px vẫn tính
  const PILL = { x: 425, y: 2300, w: 230, h: 64 };    // nút bật/tắt điểm rơi (luôn ở giữa, sát đáy)
  const down = {};
  let L = null;                                       // hình học hiện hành

  function setLayout(size, hand) {
    const p = SIZES[size] || SIZES.L, top = Math.round(2150 * p.cs), H = 2400 - top;
    const cy = top + H / 2 - 6, X = x => hand === 'L' ? 1080 - x : x;
    const ry = cy + H * 0.06, rx = 1080 - 40 - p.rot;
    L = {
      cs: p.cs, top, arm: p.arm,
      dpad: { x: X(60 + 1.5 * p.arm), y: cy },
      rotate: { x: X(rx), y: ry, r: p.rot },
      hold: { x: X(rx - (p.rot + p.hold) * 1.45), y: ry - p.rot * 0.85, r: p.hold },
      mirror: hand === 'L'
    };
  }
  setLayout('L', 'R');

  function hit(x, y) {
    if (y < L.top) return null;
    if (x >= PILL.x - 24 && x <= PILL.x + PILL.w + 24 && y >= PILL.y - 24) return 'ghost';
    const dx = x - L.dpad.x, dy = y - L.dpad.y, dd = Math.hypot(dx, dy);
    if (dd <= 1.5 * L.arm + 70) {
      if (dd < L.arm * 0.35) return null;             // vùng chết ở tâm
      return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    }
    let best = null, bd = Infinity;                   // nút gần nhất tính từ mép (nút to không bị nút nhỏ lấn)
    for (const k of ['rotate', 'hold']) {
      const a = L[k], d = Math.hypot(x - a.x, y - a.y) - a.r;
      if (d < bd) { bd = d; best = k; }
    }
    return bd <= REACH ? best : null;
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
    const a = L[name], on = !!down[name], r = a.r * (on ? 0.94 : 1);
    ctx.save();
    if (dim) ctx.globalAlpha = 0.4;
    if (teal) { ctx.shadowColor = 'rgba(45,212,191,.7)'; ctx.shadowBlur = on ? 26 : 16; }
    ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    ctx.fillStyle = teal ? grad(ctx, a.x, a.y, r, on ? '#99f6e4' : '#5eead4', '#0f766e') : grad(ctx, a.x, a.y, r, on ? '#6b7080' : '#4b4f5a', '#16181f');
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.strokeStyle = teal ? '#99f6e4' : '#d97706'; ctx.stroke();
    ctx.restore();
  }
  function arrow(ctx, x, y, r) {                      // mũi tên xoay tròn
    ctx.save(); ctx.translate(x, y);
    ctx.lineWidth = r * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, -1.9, 3.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.32, -r * 1.12); ctx.lineTo(r * 1.0, -r * 0.1); ctx.lineTo(-r * 0.05, -r * 0.18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw(ctx, st) {
    st = st || {};
    const top = L.top, arm = L.arm, d = L.dpad;
    ctx.save();
    // khay nền mờ dần lên trên
    const tray = ctx.createLinearGradient(0, top - 4, 0, top + 24);
    tray.addColorStop(0, 'rgba(5,8,16,0)'); tray.addColorStop(1, 'rgba(5,8,16,.92)');
    ctx.fillStyle = tray; ctx.fillRect(0, top - 4, 1080, 2400 - top + 4);

    // --- chữ thập (vẽ theo hệ toạ độ gốc ở tâm, phóng theo bề rộng cánh) ---
    const k = arm / 76;
    ctx.save(); ctx.translate(d.x, d.y); ctx.scale(k, k);
    const cross = new Path2D('M-38-104h76v66h66v76h-66v66h-76v-66h-66v-76h66z');
    const dg = ctx.createLinearGradient(0, -104, 0, 104); dg.addColorStop(0, '#3a3d48'); dg.addColorStop(1, '#14161c');
    ctx.shadowColor = 'rgba(251,146,60,.55)'; ctx.shadowBlur = 14;
    ctx.fillStyle = dg; ctx.fill(cross); ctx.shadowBlur = 0;
    ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = '#d97706'; ctx.stroke(cross);
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fillStyle = '#0b0d12'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#52525b'; ctx.stroke();
    const tri = (n, pts) => { ctx.fillStyle = down[n] ? '#ffffff' : '#fde7c8'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.lineTo(pts[2], pts[3]); ctx.lineTo(pts[4], pts[5]); ctx.closePath(); ctx.fill(); };
    tri('up', [0, -80, -22, -50, 22, -50]);
    tri('down', [0, 80, -22, 50, 22, 50]);
    tri('left', [-80, 0, -50, -22, -50, 22]);
    tri('right', [80, 0, 50, -22, 50, 22]);
    ctx.restore();
    const fs = Math.max(17, arm * 0.2);
    label(ctx, '↑ ' + t('pad_up'), d.x - arm, d.y - arm, '#fde7c8', fs);
    label(ctx, '↓ ' + t('pad_down'), d.x - arm, d.y + arm, '#fde7c8', fs);

    // --- nút hành động: biểu tượng ở trên, chữ nằm trong nút ---
    const h = L.hold, ro = L.rotate, holdDim = st.holdOk === false;
    round(ctx, 'hold', false, holdDim);
    ctx.save(); if (holdDim) ctx.globalAlpha = 0.4;
    const hk = h.r / 42, hy = h.y - h.r * 0.18;
    ctx.fillStyle = '#fde7c8';
    [[-18, -17], [1, -17], [1, 2]].forEach(([x, y]) => ctx.fillRect(h.x + x * hk, hy + y * hk, 16 * hk, 16 * hk));
    label(ctx, t('hold'), h.x, h.y + h.r * 0.5, holdDim ? '#94a3b8' : '#fcd38d', Math.max(14, h.r * 0.28));
    ctx.restore();
    round(ctx, 'rotate', true);
    ctx.strokeStyle = ctx.fillStyle = '#ecfeff'; arrow(ctx, ro.x, ro.y - ro.r * 0.12, ro.r * 0.4);
    label(ctx, t('rotate'), ro.x, ro.y + ro.r * 0.62, '#ecfeff', Math.max(14, ro.r * 0.28));

    // --- nút điểm rơi + thông tin lời nguyền ---
    const on = !!down.ghost;
    pill(ctx, PILL.x, PILL.y + (on ? 2 : 0), PILL.w, PILL.h);
    const pg = ctx.createLinearGradient(0, PILL.y, 0, PILL.y + PILL.h); pg.addColorStop(0, on ? '#6b7080' : '#4b4f5a'); pg.addColorStop(1, '#16181f');
    ctx.fillStyle = pg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#d97706'; ctx.stroke();
    const lit = st.ghost && !st.locked;
    ctx.beginPath(); ctx.arc(PILL.x + 37, PILL.y + 32, 11, 0, Math.PI * 2); ctx.fillStyle = st.locked ? '#ef4444' : lit ? '#2dd4bf' : '#475569'; ctx.fill();
    label(ctx, t('pad_ghost'), PILL.x + 65, PILL.y + 26, '#e2e8f0', 21, 'left');
    label(ctx, st.locked ? t('locked') : lit ? t('on') : t('off'), PILL.x + 65, PILL.y + 50, st.locked ? '#fca5a5' : lit ? '#5eead4' : '#94a3b8', 19, 'left');
    (st.curses || []).slice(0, 4).forEach((s, i) => label(ctx, s, 540, top + 30 + i * 22, '#fca5a5', 19));
    ctx.restore();
  }

  root.Pad = {
    SIZES, setLayout, hit, draw, setDown(name, on) { down[name] = !!on; },
    get cs() { return L.cs; }, get top() { return L.top; }
  };
})(window);
