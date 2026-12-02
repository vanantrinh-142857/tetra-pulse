// ===== MODULE: ENGINE — luật chơi thuần (không DOM). Phụ thuộc: CONFIG =====
// API: Engine.create(opts) -> game { update(dt), cmd(name), choosePerk(i), drainEvents(), view() }
// Lưu đồ: Spawn -> Input -> Lock -> Wild -> TopCheck(+Bảo hiểm) -> LineCheck -> Đặc biệt
//         -> ClearScore -> Fever -> Perk -> Garbage -> SpeedUp -> Spawn
(function (root) {
  const C = root.CONFIG || require('./config.js');
  const W = C.COLS, H = C.ROWS + C.HIDDEN;

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(opts) {
    opts = opts || {};
    const rnd = opts.random || (opts.seed != null ? mulberry32(opts.seed) : Math.random);
    const M = C.MODES[opts.mode || 'classic'] || C.MODES.classic;
    // Chuỗi gạch riêng (Hàng Ngày): mọi người cùng ngày nhận cùng một chuỗi, không lệch theo cách chơi
    const rndBag = opts.pieceSeed != null ? mulberry32(opts.pieceSeed) : rnd;
    const g = {
      board: Array.from({ length: H }, () => Array(W).fill(null)),
      bag: [], piece: null, next: null, hold: null, canHold: true,
      score: 0, combo: 0, energy: 0, lines: 0, time: 0,
      fever: 0, chrono: 0, gravAcc: 0, speedLevel: 0,
      lockTimer: 0, lockResets: 0, softDrop: false,
      garbageTimer: 0, garbagePending: false, garbageWarned: false,
      perks: { minimalist: false, greedy: false, magnet: false, insurance: false },
      perkOffer: null, mode: 'play', clearing: null, resumeStage: null,
      modeId: opts.mode || 'classic', result: null, t0: M.startTime || 0, incoming: 0,
      curses: { rush: false, blind: false, heavy: false, nohold: false }, perkCurse: null,
      stats: { pieces: 0, quads: 0, maxCombo: 0, specials: 0 },
      events: []
    };
    const emit = (type, data) => g.events.push(Object.assign({ type }, data || {}));

    // ---------- Tiện ích bảng ----------
    const cellsOf = (p, rot = p.rot, x = p.x, y = p.y) => C.SHAPES[p.type][rot].map(([cx, cy]) => [x + cx, y + cy]);
    const fits = (p, rot, x, y) => cellsOf(p, rot, x, y).every(([cx, cy]) => cx >= 0 && cx < W && cy < H && (cy < 0 || !g.board[cy][cx]));
    const rowFull = r => g.board[r].every(Boolean);
    const rowEmpty = r => g.board[r].every(c => !c);
    const stackHeight = () => { for (let r = 0; r < H; r++) if (!rowEmpty(r)) return H - r; return 0; };
    const act = () => { let a = 1; C.ACTS.forEach((t, i) => { if (g.time >= t) a = i + 1; }); return a; };
    const GR = M.gravity || C.GRAVITY;
    const gravityMs = () => Math.max(GR.min, GR.base * Math.pow(GR.factor, g.speedLevel + (g.curses.heavy ? C.CURSE_HEAVY_LEVELS : 0)));
    const played = () => g.time - g.t0;
    const garbageFrom = () => M.garbageFromAct || C.GARBAGE_FROM_ACT;
    const garbageOn = () => !M.noGarbage && act() >= garbageFrom();
    const perkEvery = () => M.perkEvery || C.PERK_EVERY;
    // Chu kỳ hàng rác: có thể rút ngắn dần theo thời gian (Sinh Tồn) hoặc do lời nguyền
    function garbageEvery() {
      let ms = C.GARBAGE_EVERY_MS;
      if (M.garbageRamp) ms = Math.max(M.garbageRamp.min, ms - M.garbageRamp.step * Math.floor(played() / M.garbageRamp.everyMs));
      if (g.curses.rush) ms = Math.max(15000, ms - C.CURSE_RUSH_MS);
      return ms;
    }

    function takeFromBag() {
      if (!g.bag.length) {
        g.bag = Object.keys(C.SHAPES);
        for (let i = g.bag.length - 1; i > 0; i--) { const j = Math.floor(rndBag() * (i + 1)); [g.bag[i], g.bag[j]] = [g.bag[j], g.bag[i]]; }
      }
      const type = g.bag.pop();
      const rate = M.noSpecials ? 0 : g.fever > 0 ? 1 : C.SPECIAL_RATE;
      const roll = rndBag();
      let special = null;
      if (roll < rate) special = { idx: Math.floor(rndBag() * 4), kind: C.SPECIAL_KINDS[Math.floor(rndBag() * 4)] };
      else if (opts.pieceSeed != null) { rndBag(); rndBag(); }   // luôn rút đủ 3 số để chuỗi không lệch theo Fever
      return { type, special };
    }

    // ---------- Spawn ----------
    function spawn(def) {
      const d = def || g.next || takeFromBag();
      if (!def) g.next = takeFromBag();
      g.piece = { type: d.type, special: d.special, rot: 0, x: 3, y: C.HIDDEN - 1 };
      if (d.type === 'I') g.piece.y = C.HIDDEN - 2;
      g.lockTimer = 0; g.lockResets = 0; g.gravAcc = 0;
      if (!fits(g.piece, 0, g.piece.x, g.piece.y)) {
        // Không sinh được gạch = vượt vạch đỏ -> kiểm tra bảo hiểm
        if (!topOutRescue('spawn')) return;
        if (!fits(g.piece, 0, g.piece.x, g.piece.y)) return gameOver();
      }
      emit(d.special ? 'SPAWN_SPECIAL' : 'SPAWN_NORMAL', { kind: d.special && d.special.kind });
    }

    // ---------- Điều khiển ----------
    function tryMove(dx, dy) {
      const p = g.piece;
      if (!fits(p, p.rot, p.x + dx, p.y + dy)) return false;
      p.x += dx; p.y += dy;
      return true;
    }
    function grounded() { const p = g.piece; return !fits(p, p.rot, p.x, p.y + 1); }
    function touchLock() { if (grounded() && g.lockResets < C.LOCK_RESETS) { g.lockTimer = 0; g.lockResets++; } }
    function rotate(dir) {
      const p = g.piece, nr = (p.rot + dir + 4) % 4;
      for (const [kx, ky] of C.KICKS) {
        if (fits(p, nr, p.x + kx, p.y + ky)) { p.x += kx; p.y += ky; p.rot = nr; touchLock(); emit('ROTATE'); return true; }
      }
      return false;
    }
    function ghostY(p = g.piece, x = p.x) { let y = p.y; while (fits(p, p.rot, x, y + 1)) y++; return y; }

    // Từ trường: thử cột x-1, x, x+1 (đi ngang được), chọn chỗ tạo ít lỗ hổng nhất
    function holesAfter(p, x, y) {
      const occ = new Set(cellsOf(p, p.rot, x, y).map(([a, b]) => a + ',' + b));
      let holes = 0;
      const cols = new Set(cellsOf(p, p.rot, x, y).map(c => c[0]));
      cols.forEach(cx => {
        let covered = false;
        for (let r = 0; r < H; r++) {
          const filled = occ.has(cx + ',' + r) || !!g.board[r][cx];
          if (filled) covered = true; else if (covered) holes++;
        }
      });
      return holes;
    }
    function magnetAdjust() {
      const p = g.piece;
      let best = { x: p.x, h: holesAfter(p, p.x, ghostY(p, p.x)) };
      for (const dx of [-1, 1]) {
        const nx = p.x + dx;
        if (!fits(p, p.rot, nx, p.y)) continue;
        const h = holesAfter(p, nx, ghostY(p, nx));
        if (h < best.h) best = { x: nx, h };
      }
      if (best.x !== p.x) { emit('MAGNET_PULL', { from: p.x, to: best.x }); p.x = best.x; }
    }

    function hardDrop() {
      if (g.perks.magnet) magnetAdjust();
      const y0 = g.piece.y, y = ghostY();
      g.piece.y = y; g.score += 2 * (y - y0);
      const cells = cellsOf(g.piece);
      emit('HARD_DROP', { cells });
      lock();
    }

    function holdPiece() {
      if (!g.canHold || g.curses.nohold) return;
      const cur = { type: g.piece.type, special: g.piece.special };   // giữ nguyên thuộc tính đặc biệt
      g.canHold = false;
      if (g.hold) { const h = g.hold; g.hold = cur; spawn(h); } else { g.hold = cur; spawn(); }
      emit('HOLD');
    }

    // ---------- Khóa gạch & chuỗi xử lý theo lưu đồ ----------
    function lock() {
      const p = g.piece, cells = cellsOf(p);
      cells.forEach(([x, y], i) => {
        if (y < 0) return;
        const s = p.special && p.special.idx === i ? p.special.kind : null;
        g.board[y][x] = { c: s === 'wild' ? 'wild' : C.PIECE_COLORS[p.type], s: s && s !== 'wild' ? s : null };
      });
      g.piece = null; g.canHold = true; g.stats.pieces++;
      emit('LOCK', { cells });
      // [WildCheck]
      if (p.special && p.special.kind === 'wild') wildFill(cells[p.special.idx], cells);
      // [TopCheck] vượt vạch đỏ = còn ô khóa trong vùng ẩn
      if (aboveRedLine() && !topOutRescue('lock')) return;
      // [LineCheck]
      lineCheck();
    }

    function wildFill(wcell, cells) {
      const order = [wcell[0]].concat(cells.map(c => c[0]).filter(x => x !== wcell[0]));
      for (const cx of order) {
        const top = Math.max(...cells.filter(c => c[0] === cx).map(c => c[1]));
        for (let r = top + 1; r < H; r++) {
          if (!g.board[r][cx]) { g.board[r][cx] = { c: 'wild', s: null }; emit('WILD_FILL', { x: cx, y: r }); return; }
        }
      }
    }

    function aboveRedLine() { for (let r = 0; r < C.HIDDEN; r++) if (!rowEmpty(r)) return true; return false; }

    // Trả true nếu ván tiếp tục
    function topOutRescue(where) {
      if (!g.perks.insurance) { gameOver(); return false; }
      g.perks.insurance = false;
      let removed = 0;
      for (let r = 0; r < H && removed < C.INSURANCE_ROWS; r++) {
        if (!rowEmpty(r)) { g.board.splice(r, 1); g.board.unshift(Array(W).fill(null)); removed++; }
      }
      emit('INSURANCE_TRIGGER', { rows: removed, where });
      return true;
    }

    function endGame(result) {
      if (g.mode === 'over') return;
      g.mode = 'over'; g.result = result;
      emit('GAME_OVER', { score: g.score, lines: g.lines, time: played(), result });
    }
    const gameOver = () => endGame('lose');

    function lineCheck() {
      const full = [];
      for (let r = 0; r < H; r++) if (rowFull(r)) full.push(r);
      if (!full.length) {
        if (g.combo > 0) emit('COMBO_BREAK', { combo: g.combo });
        g.combo = 0;
        return afterClear('garbage');
      }
      // [SpecialCheck] quét toàn bộ gạch đặc biệt trong hàng xóa, xếp hàng mọi hiệu ứng (có lan truyền)
      const mark = new Set(full.flatMap(r => Array.from({ length: W }, (_, x) => x + ',' + r)));
      const done = new Set(), queue = [];
      const enqueue = () => mark.forEach(k => {
        if (done.has(k)) return;
        const [x, y] = k.split(',').map(Number), c = g.board[y][x];
        if (c && c.s) { done.add(k); queue.push({ x, y, s: c.s }); }
      });
      enqueue();
      let chrono = false;
      while (queue.length) {
        const t = queue.shift();
        g.stats.specials++;
        if (t.s === 'bomb') {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const x = t.x + dx, y = t.y + dy;
            if (x >= 0 && x < W && y >= 0 && y < H) mark.add(x + ',' + y);
          }
          emit('BOMB_TRIGGER', { x: t.x, y: t.y });
        } else if (t.s === 'beam') {
          for (let y = 0; y < H; y++) mark.add(t.x + ',' + y);
          emit('BEAM_TRIGGER', { x: t.x, y: t.y });
        } else if (t.s === 'chrono') {
          chrono = true;
        }
        enqueue();
      }
      if (chrono) { const fresh = g.chrono <= 0; g.chrono = C.CHRONO_MS; emit('CHRONO_START', { fresh }); }

      // Thẻ Kẻ Tham Lam: xóa 4 hàng -> dọn thêm 2 hàng dưới đáy
      const extraRows = [];
      if (full.length >= 4 && g.perks.greedy) {
        for (let r = H - 1; r >= 0 && extraRows.length < C.GREEDY_ROWS; r--) if (!full.includes(r) && !rowEmpty(r)) extraRows.push(r);
        if (extraRows.length) emit('GREEDY_BONUS', { rows: extraRows });
      }
      const removeRows = full.concat(extraRows).sort((a, b) => a - b);
      let effectCells = 0;
      mark.forEach(k => { const [x, y] = k.split(',').map(Number); if (!removeRows.includes(y) && g.board[y][x]) effectCells++; });

      // [ClearScore] tính điểm/năng lượng
      const n = full.length;
      g.combo++;
      g.stats.maxCombo = Math.max(g.stats.maxCombo, g.combo);
      let base = C.LINE_SCORE[Math.min(n, 4)] + Math.max(0, n - 4) * 200 + extraRows.length * 200;
      let mult = 1 + C.COMBO_STEP * (g.combo - 1);
      if (g.perks.minimalist && (n === 1 || n === 2)) { mult *= 1.5; emit('MINIMALIST_BONUS'); }
      if (g.fever > 0) mult *= 2;
      const gained = Math.round(base * mult + effectCells * C.EFFECT_CELL_SCORE * (g.fever > 0 ? 2 : 1));
      g.score += gained;
      const oldLines = g.lines;
      g.lines += removeRows.length;
      if (g.fever <= 0 && !M.noSpecials) g.energy = Math.min(100, g.energy + n * C.ENERGY_PER_LINE + (g.combo - 1) * C.ENERGY_PER_COMBO);
      if (n >= 4) g.stats.quads++;
      emit('LINE_CLEAR', { rows: full, extraRows, count: n, combo: g.combo, gained, quad: n >= 4 });
      if (M.versus) {                                   // Đấu Với Máy: hàng xóa được đổi thành hàng rác, bù trừ với rác đang chờ
        let atk = C.ATTACK[Math.min(n, 4)];
        const cut = Math.min(g.incoming, atk); g.incoming -= cut; atk -= cut;
        if (atk > 0) emit('ATTACK', { n: atk });
      }

      // Khựng hình + hoạt cảnh xóa hàng, rồi mới gỡ khỏi bảng
      g.clearing = { t: 0, total: C.HITSTOP_MS + C.CLEAR_ANIM_MS, rows: removeRows, mark: Array.from(mark), oldLines };
      g.mode = 'clearing';
    }

    function finishClear() {
      const cl = g.clearing;
      cl.mark.forEach(k => { const [x, y] = k.split(',').map(Number); g.board[y][x] = null; });
      cl.rows.forEach(r => { g.board.splice(r, 1); g.board.unshift(Array(W).fill(null)); });
      g.clearing = null; g.mode = 'play';
      if (M.goalLines && g.lines >= M.goalLines) return endGame('win');
      if (M.prefillGarbage && !g.board.some(r => r.some(c => c && c.c === 'garbage'))) return endGame('win');
      afterClear('fever', cl.oldLines);
    }

    // Dâng n hàng rác (1 lỗ chung). Trả false nếu ván kết thúc
    function riseGarbage(n, where) {
      const hole = Math.floor(rnd() * W);
      for (let i = 0; i < n; i++) {
        g.board.shift();
        g.board.push(Array.from({ length: W }, (_, x) => x === hole ? null : { c: 'garbage', s: null }));
      }
      emit('GARBAGE_RISE', { hole, rows: n });
      return !(aboveRedLine() && !topOutRescue(where));
    }

    // Các bước sau ClearScore, có thể dừng ở Perk rồi tiếp tục
    function afterClear(stage, oldLines) {
      if (stage === 'fever') {
        if (g.energy >= 100 && g.fever <= 0) {
          g.energy = 0; g.fever = C.FEVER_MS;
          if (g.next && !g.next.special) g.next.special = { idx: Math.floor(rnd() * 4), kind: C.SPECIAL_KINDS[Math.floor(rnd() * 4)] };
          emit('ENERGY_FULL'); emit('FEVER_START');
        }
        stage = 'perk';
      }
      if (stage === 'perk') {
        // So mốc trước/sau để không bỏ lỡ mốc khi xóa nhiều hàng
        if (!M.noPerks && oldLines != null && Math.floor(g.lines / perkEvery()) > Math.floor(oldLines / perkEvery())) {
          const pool = C.PERKS.filter(k => !g.perks[k]);
          if (pool.length) {
            for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
            g.perkOffer = pool.slice(0, 3);
            if (M.curses) {                              // mỗi thẻ đi kèm một lời nguyền khác nhau (chưa bị dính)
              const cp = C.CURSES.filter(k => !g.curses[k]);
              for (let i = cp.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cp[i], cp[j]] = [cp[j], cp[i]]; }
              g.perkCurse = {}; g.perkOffer.forEach((k, i) => { if (cp[i]) g.perkCurse[k] = cp[i]; });
            }
            g.mode = 'perk';
            emit('PERK_OFFER', { options: g.perkOffer });
            return;
          }
        }
        stage = 'garbage';
      }
      if (stage === 'garbage') {
        if (g.garbagePending && garbageOn()) {
          g.garbagePending = false; g.garbageWarned = false;
          if (!riseGarbage(1, 'garbage')) return;
        }
        if (g.incoming > 0) {                            // rác do đối thủ gửi sang: dâng một lượt, cùng một lỗ
          const n = g.incoming; g.incoming = 0;
          if (!riseGarbage(n, 'versus')) return;
        }
        stage = 'speed';
      }
      if (stage === 'speed') {
        const lvl = Math.floor(g.time / GR.stepMs);
        if (lvl > g.speedLevel) { g.speedLevel = lvl; emit('SPEED_UP', { level: lvl }); }
      }
      if (g.mode === 'play') spawn();
    }

    // ---------- Vòng thời gian ----------
    function update(dt) {
      if (g.mode === 'over' || g.mode === 'perk') return;
      if (g.mode === 'clearing') {
        g.clearing.t += dt;
        tickClocks(dt);
        if (g.mode === 'over') return;
        if (g.clearing.t >= g.clearing.total) finishClear();
        return;
      }
      tickClocks(dt);
      if (g.mode === 'over' || !g.piece) return;
      const interval = g.softDrop ? Math.min(C.SOFT_DROP_MS, gravityMs()) : gravityMs();
      if (g.chrono <= 0 || g.softDrop) {
        g.gravAcc += dt;
        while (g.gravAcc >= interval && g.piece) {
          g.gravAcc -= interval;
          if (tryMove(0, 1)) { if (g.softDrop) g.score += 1; } else break;
        }
      }
      if (g.piece && grounded()) {
        g.lockTimer += dt;
        if (g.lockTimer >= C.LOCK_DELAY_MS) lock();
      } else g.lockTimer = 0;
    }

    function tickClocks(dt) {
      const prevAct = act();
      g.time += dt;
      if (act() !== prevAct) emit('ACT_CHANGE', { act: act() });
      if (M.timeLimit && played() >= M.timeLimit) return endGame('time');
      if (g.fever > 0 && !M.feverForever) { g.fever -= dt; if (g.fever <= 0) { g.fever = 0; emit('FEVER_END'); } }
      if (g.chrono > 0) { g.chrono -= dt; if (g.chrono <= 0) { g.chrono = 0; emit('CHRONO_END'); } }
      if (garbageOn() && !g.garbagePending) {
        const every = garbageEvery();
        g.garbageTimer += dt;
        if (!g.garbageWarned && g.garbageTimer >= every - C.GARBAGE_WARN_MS) { g.garbageWarned = true; emit('GARBAGE_WARNING'); }
        if (g.garbageTimer >= every) { g.garbageTimer -= every; g.garbagePending = true; }
      }
    }

    function cmd(name) {
      if (g.mode !== 'play' || !g.piece) return false;
      switch (name) {
        case 'left': if (tryMove(-1, 0)) { touchLock(); emit('MOVE'); return true; } return false;
        case 'right': if (tryMove(1, 0)) { touchLock(); emit('MOVE'); return true; } return false;
        case 'rotate': return rotate(1);
        case 'rotateCCW': return rotate(-1);
        case 'hardDrop': hardDrop(); return true;
        case 'hold': holdPiece(); return true;
        case 'softOn': g.softDrop = true; return true;
        case 'softOff': g.softDrop = false; return true;
      }
      return false;
    }

    function choosePerk(i) {
      if (g.mode !== 'perk' || !g.perkOffer || !g.perkOffer[i]) return false;
      const k = g.perkOffer[i];
      g.perks[k] = true; g.perkOffer = null; g.mode = 'play';
      const curse = g.perkCurse && g.perkCurse[k]; g.perkCurse = null;
      if (curse) { g.curses[curse] = true; emit('CURSE', { curse }); }
      emit('PERK_SELECTED', { perk: k });
      afterClear('garbage');
      return true;
    }

    function view() {
      const p = g.piece;
      return {
        board: g.board, mode: g.mode, score: g.score, lines: g.lines, combo: g.combo,
        energy: g.energy, fever: g.fever, chrono: g.chrono, time: played(), act: act(),
        modeId: g.modeId, result: g.result, goalLines: M.goalLines || null,
        timeLeft: M.timeLimit ? Math.max(0, M.timeLimit - played()) : null,
        garbageLeft: M.prefillGarbage ? g.board.filter(r => r.some(c => c && c.c === 'garbage')).length : null,
        curses: M.curses ? g.curses : null, perkCurse: g.perkCurse, noGhost: g.curses.blind, noHold: g.curses.nohold,
        incoming: g.incoming,
        next: g.next, hold: g.hold, canHold: g.canHold, perks: g.perks, perkOffer: g.perkOffer,
        clearing: g.clearing, stats: g.stats, speedLevel: g.speedLevel,
        danger: stackHeight() >= C.DANGER_HEIGHT,
        garbageIn: garbageOn() ? Math.max(0, garbageEvery() - g.garbageTimer) : null,
        garbagePending: g.garbagePending,
        piece: p ? { type: p.type, special: p.special, rot: p.rot, x: p.x, y: p.y, cells: cellsOf(p), ghost: cellsOf(p, p.rot, p.x, ghostY()) } : null
      };
    }

    function drainEvents() { const e = g.events; g.events = []; return e; }

    // ---------- Khởi tạo theo chế độ ----------
    g.time = g.t0; g.speedLevel = Math.floor(g.time / GR.stepMs);
    if (M.feverForever) { g.fever = C.FEVER_MS; emit('FEVER_START'); }
    if (M.prefillGarbage) {
      for (let r = H - M.prefillGarbage; r < H; r++) {
        const hole = Math.floor(rnd() * W);
        for (let x = 0; x < W; x++) if (x !== hole) g.board[r][x] = { c: 'garbage', s: null };
      }
    }
    g.next = takeFromBag();
    spawn();
    // Nhận hàng rác từ đối thủ / kết thúc ván từ bên ngoài (Đấu Với Máy)
    const receiveGarbage = n => { if (g.mode !== 'over') g.incoming += n; };
    const forceEnd = result => endGame(result);
    // Cổng kiểm thử: truy cập trạng thái thô
    return { update, cmd, choosePerk, drainEvents, view, receiveGarbage, forceEnd, _g: g, _lock: lock };
  }

  const Engine = { create };
  root.Engine = Engine;
  if (typeof module !== 'undefined') module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
