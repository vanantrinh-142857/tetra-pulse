// ===== MODULE: BOT — máy chơi thay người (Đấu Với Máy). Chỉ đọc view() và gửi lệnh qua cmd(). Phụ thuộc: CONFIG =====
// API: Bot.create(game, levelName, random?) -> { update(dt) }
// Mỗi khối mới: thử mọi (xoay, cột), chấm điểm bảng sau khi đặt, rồi xoay/di chuyển/thả như người chơi.
(function (root) {
  const C = root.CONFIG || require('./config.js');
  const W = C.COLS, H = C.ROWS + C.HIDDEN;

  const fits = (board, cells, ox, y) => cells.every(([cx, cy]) => {
    const x = ox + cx, r = y + cy;
    return x >= 0 && x < W && r < H && (r < 0 || !board[r][x]);
  });

  // Chấm điểm bảng sau khi đặt (độ cao tổng, lỗ hổng, độ gồ ghề, số hàng xóa)
  function score(board, cells, ox, y) {
    const occ = board.map(r => r.map(Boolean));
    cells.forEach(([cx, cy]) => { const r = y + cy; if (r >= 0) occ[r][ox + cx] = true; });
    let lines = 0;
    const rows = occ.filter(r => { const full = r.every(Boolean); if (full) lines++; return !full; });
    while (rows.length < H) rows.unshift(Array(W).fill(false));
    const heights = [];
    let holes = 0;
    for (let x = 0; x < W; x++) {
      let top = H;
      for (let r = 0; r < H; r++) if (rows[r][x]) { top = r; break; }
      heights.push(H - top);
      for (let r = top + 1; r < H; r++) if (!rows[r][x]) holes++;
    }
    const agg = heights.reduce((a, b) => a + b, 0);
    let bump = 0;
    for (let x = 0; x < W - 1; x++) bump += Math.abs(heights[x] - heights[x + 1]);
    return -0.51 * agg + 0.76 * lines - 0.36 * holes * 1.6 - 0.18 * bump;
  }

  // Mọi nước đi TỚI ĐƯỢC của một loại khối, điểm cao đứng trước.
  // Tới được = xoay tại chỗ sinh (có kick như engine), trượt ngang ở độ cao đó không vướng, rồi thả thẳng xuống.
  // (Không xét tới được thì máy sẽ chất đống giữa bảng, chặn lối rồi tự chết.)
  function plan(board, type) {
    const spawnY = type === 'I' ? C.HIDDEN - 2 : C.HIDDEN - 1, out = [];
    for (let rot = 0; rot < 4; rot++) {
      const sh = C.SHAPES[type][rot];
      const minC = Math.min(...sh.map(c => c[0])), maxC = Math.max(...sh.map(c => c[0]));
      let pose = { x: 3, y: spawnY }, ok = true;
      for (const nr of (rot === 3 ? [3] : Array.from({ length: rot }, (_, i) => i + 1))) {   // khớp cách main gửi lệnh: xoay thuận 1-2 lần, hoặc ngược 1 lần
        const k = C.KICKS.find(([kx, ky]) => fits(board, C.SHAPES[type][nr], pose.x + kx, pose.y + ky));
        if (!k) { ok = false; break; }
        pose = { x: pose.x + k[0], y: pose.y + k[1] };
      }
      if (!ok) continue;
      for (let ox = -minC; ox <= W - 1 - maxC; ox++) {
        const dir = Math.sign(ox - pose.x);
        let x = pose.x, blocked = false;
        while (x !== ox) { x += dir; if (!fits(board, sh, x, pose.y)) { blocked = true; break; } }
        if (blocked) continue;
        let y = pose.y;
        while (fits(board, sh, ox, y + 1)) y++;
        out.push({ rot, minX: ox + minC, y, s: score(board, sh, ox, y) });
      }
    }
    return out.sort((a, b) => b.s - a.s);
  }

  function create(game, levelName, random) {
    const L = C.BOT_LEVELS[levelName] || C.BOT_LEVELS.normal, rnd = random || Math.random;
    let curId = -1, target = null, wait = 0, acc = 0;

    function act() {
      const p = game.view().piece; if (!p) return;
      const need = (target.rot - p.rot + 4) % 4;
      if (need) { if (!game.cmd(need === 3 ? 'rotateCCW' : 'rotate')) target.rot = p.rot; return; }   // xoay không được thì chịu hướng hiện tại
      const minX = Math.min(...p.cells.map(c => c[0]));
      if (minX === target.minX) { game.cmd('hardDrop'); return; }
      if (!game.cmd(minX < target.minX ? 'right' : 'left')) game.cmd('hardDrop');                     // kẹt thì thả luôn
    }

    return {
      update(dt) {
        const v = game.view();
        if (v.mode !== 'play' || !v.piece) { target = null; return; }
        if (v.stats.pieces !== curId) { curId = v.stats.pieces; target = null; wait = L.think; acc = 0; }
        if (wait > 0) { wait -= dt; return; }
        if (!target) {
          const cand = plan(v.board, v.piece.type);
          if (!cand.length) { game.cmd('hardDrop'); return; }
          const k = rnd() < L.slip ? Math.min(cand.length - 1, 1 + Math.floor(rnd() * Math.max(1, L.top - 1))) : 0;
          target = Object.assign({}, cand[k]);
        }
        acc += dt;
        while (acc >= L.step) { acc -= L.step; act(); if (game.view().mode !== 'play') break; }
      }
    };
  }

  const Bot = { create, plan };
  root.Bot = Bot;
  if (typeof module !== 'undefined') module.exports = Bot;
})(typeof window !== 'undefined' ? window : globalThis);
