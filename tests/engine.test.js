// Chạy: node tests/engine.test.js
const C = require('../js/config.js');
const Engine = require('../js/engine.js');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.log('FAIL:', name); } };
const H = C.ROWS + C.HIDDEN, W = C.COLS;
const fillRow = (g, r, hole, cell) => { for (let x = 0; x < W; x++) g.board[r][x] = x === hole ? null : (cell ? cell(x) : { c: 'red', s: null }); };
const clearBoard = g => g.board.forEach(r => r.fill(null));
const settle = (game, ms = 1000) => { for (let i = 0; i < ms / 16; i++) game.update(16); };
// Đặt một khối I nằm ngang ở hàng r, cột 0..3
const placeI = (g, x, r) => { g.piece = { type: 'I', rot: 0, x, y: r - 1, special: null }; };

// 1. Xóa 1 hàng: điểm, combo, năng lượng
{
  const game = Engine.create({ seed: 1 }), g = game._g; clearBoard(g);
  fillRow(g, H - 1, null); for (let x = 0; x < 4; x++) g.board[H - 1][x] = null;
  placeI(g, 0, H - 1); game._lock(); settle(game, 500);
  const ev = game.drainEvents().map(e => e.type);
  ok(ev.includes('LINE_CLEAR'), 'line clear event');
  ok(g.lines === 1 && g.combo === 1 && g.score === 100, 'score 100 combo 1 got ' + g.score);
  ok(g.energy === C.ENERGY_PER_LINE, 'energy +8');
  ok(g.board[H - 1].every(c => !c), 'row removed');
}
// 2. Bomb trong hàng xóa phá 3x3; Beam xóa cột; gom cả hai (không loại trừ)
{
  const game = Engine.create({ seed: 2 }), g = game._g; clearBoard(g);
  fillRow(g, H - 1, null); for (let x = 0; x < 4; x++) g.board[H - 1][x] = null;
  g.board[H - 1][6] = { c: 'red', s: 'bomb' }; g.board[H - 1][9] = { c: 'red', s: 'beam' };
  for (let r = H - 6; r < H - 1; r++) g.board[r][9] = { c: 'blue', s: null };
  g.board[H - 2][5] = { c: 'blue', s: null }; g.board[H - 2][7] = { c: 'blue', s: null };
  placeI(g, 0, H - 1); game._lock();
  const ev = game.drainEvents().map(e => e.type);
  ok(ev.includes('BOMB_TRIGGER') && ev.includes('BEAM_TRIGGER'), 'bomb + beam both queued');
  settle(game, 500);
  ok(!g.board[H - 1][5] && !g.board[H - 1][7], 'bomb 3x3 cleared neighbours');
  let col = 0; for (let r = 0; r < H; r++) if (g.board[r][9]) col++;
  ok(col === 0, 'beam cleared column 9');
}
// 3. Mốc thẻ khi nhảy qua 15 (14 -> 16) và chọn thẻ
{
  const game = Engine.create({ seed: 3 }), g = game._g; clearBoard(g); g.lines = 14;
  fillRow(g, H - 1, null); fillRow(g, H - 2, null);
  for (let x = 0; x < 4; x++) { g.board[H - 1][x] = null; }
  g.board[H - 2][0] = null; g.board[H - 2][1] = null; g.board[H - 2][2] = null; g.board[H - 2][3] = null;
  g.piece = { type: 'O', rot: 0, x: -1, y: H - 2, special: null }; // O chiếm cột 0..1 hàng H-2..H-1
  game._lock(); settle(game, 500);
  // còn hở cột 2,3 -> chưa xóa; lấp tiếp
  g.piece = { type: 'O', rot: 0, x: 1, y: H - 2, special: null }; game._lock(); settle(game, 500);
  ok(g.lines === 16, 'lines 16 got ' + g.lines);
  ok(g.mode === 'perk' && g.perkOffer.length === 3, 'perk offered');
  const t0 = g.time; settle(game, 1000); ok(g.time === t0, 'clocks paused in perk');
  const pick = g.perkOffer[0]; game.choosePerk(0);
  ok(g.perks[pick] && g.mode === 'play' && g.piece, 'perk chosen & resumed');
}
// 4. Bảo hiểm cứu lõi
{
  const game = Engine.create({ seed: 4 }), g = game._g; clearBoard(g); g.perks.insurance = true;
  for (let r = 1; r < H; r++) fillRow(g, r, r % W);
  g.piece = { type: 'O', rot: 0, x: 3, y: -1, special: null };
  game._lock();
  const ev = game.drainEvents().map(e => e.type);
  ok(ev.includes('INSURANCE_TRIGGER') && !ev.includes('GAME_OVER'), 'insurance saves');
  ok(!g.perks.insurance, 'insurance consumed');
  // lần 2 -> game over
  for (let r = 1; r < H; r++) fillRow(g, r, r % W);
  g.piece = { type: 'O', rot: 0, x: 3, y: -1, special: null }; game._lock();
  ok(g.mode === 'over', 'second top-out = game over');
}
// 5. Wild lấp ô trống bên dưới
{
  const game = Engine.create({ seed: 5 }), g = game._g; clearBoard(g);
  g.board[H - 1][4] = null; g.board[H - 2][4] = { c: 'red', s: null }; // ô trống bị che ở (4,H-1)
  g.piece = { type: 'O', rot: 0, x: 3, y: H - 4, special: { idx: 0, kind: 'wild' } }; // O ở cột 4..5, hàng H-4..H-3
  game._lock();
  const ev = game.drainEvents();
  const w = ev.find(e => e.type === 'WILD_FILL');
  ok(w && w.x === 4 && w.y === H - 1 && g.board[H - 1][4], 'wild filled hole below');
}
// 6. Hàng rác từ Hồi 3, mỗi 45 s, có 1 lỗ
{
  const game = Engine.create({ seed: 6 }), g = game._g; clearBoard(g); g.time = C.ACTS[2];
  g.chrono = 1e9; // không cho rơi
  for (let i = 0; i < C.GARBAGE_EVERY_MS / 100 + 2; i++) game.update(100);
  ok(g.garbagePending, 'garbage pending after 45s');
  g.piece = { type: 'O', rot: 0, x: 3, y: H - 2, special: null }; game._lock();
  const ev = game.drainEvents().map(e => e.type);
  ok(ev.includes('GARBAGE_RISE'), 'garbage risen');
  ok(g.board[H - 1].filter(Boolean).length === 9, 'garbage row has 1 hole');
}
// 7. Fever khi năng lượng đầy: x2 điểm, 100% gạch đặc biệt
{
  const game = Engine.create({ seed: 7 }), g = game._g; clearBoard(g); g.energy = 96;
  fillRow(g, H - 1, null); for (let x = 0; x < 4; x++) g.board[H - 1][x] = null;
  placeI(g, 0, H - 1); game._lock(); settle(game, 400);
  ok(g.fever > 0 && g.energy === 0, 'fever started');
  ok(g.next.special, 'next upgraded to special at fever start');
  let allSpecial = true;
  const game2 = Engine.create({ seed: 8 }); game2._g.fever = 99999;
  game2.cmd('hardDrop'); settle(game2, 50); // bỏ 2 khối đã sinh trước Fever
  for (let i = 0; i < 30; i++) { game2._g.board.forEach(r => r.fill(null)); game2.cmd('hardDrop'); settle(game2, 50); if (game2._g.piece && !game2._g.piece.special) allSpecial = false; }
  ok(allSpecial, 'fever => all pieces special');
}
// 8. Chơi ngẫu nhiên dài: không lỗi, bảng luôn đúng kích thước
{
  let crashes = 0, overs = 0;
  for (let s = 0; s < 40; s++) {
    try {
      const game = Engine.create({ seed: 100 + s }); const g = game._g;
      const acts = ['left', 'right', 'rotate', 'rotateCCW', 'hardDrop', 'hold'];
      for (let i = 0; i < 6000 && g.mode !== 'over'; i++) {
        if (g.mode === 'perk') game.choosePerk(i % 3 < g.perkOffer.length ? i % 3 : 0);
        if (i % 7 === 0) game.cmd(acts[(i * 31 + s) % acts.length]);
        game.update(50); game.drainEvents();
        if (g.board.length !== H || g.board.some(r => r.length !== W)) throw new Error('board shape');
      }
      if (g.mode === 'over') overs++;
    } catch (e) { crashes++; console.log(e); }
  }
  ok(crashes === 0, 'random play no crash');
  console.log('random games ended:', overs, '/ 40');
}

// ===== Chế độ chơi =====
const clearOneRow = game => {            // xếp sẵn 1 hàng đầy chỉ thiếu 4 ô, rồi thả khối I vào
  const g = game._g; clearBoard(g); fillRow(g, H - 1, null); for (let x = 0; x < 4; x++) g.board[H - 1][x] = null;
  placeI(g, 0, H - 1); game._lock(); settle(game, 500);
};
const clearTwoRows = game => {           // 2 hàng đầy thiếu cột 4,5; thả khối O
  const g = game._g; clearBoard(g); fillRow(g, H - 1, null); fillRow(g, H - 2, null);
  [H - 1, H - 2].forEach(r => { g.board[r][4] = null; g.board[r][5] = null; });
  g.piece = { type: 'O', rot: 0, x: 3, y: H - 2, special: null }; game._lock(); settle(game, 500);
};
// 9. Nước Rút: đủ 40 hàng -> thắng; không có thẻ bổ trợ
{
  const game = Engine.create({ seed: 11, mode: 'sprint' }), g = game._g; g.lines = 39;
  clearOneRow(game);
  ok(g.mode === 'over' && g.result === 'win', 'sprint win at 40 lines, got ' + g.result);
  ok(game.view().time > 0 && game.view().goalLines === 40, 'sprint view time/goal');
  const g2 = Engine.create({ seed: 12, mode: 'sprint' }); g2._g.lines = 14; clearOneRow(g2);
  ok(g2._g.mode === 'play', 'sprint no perk offer at 15 lines');
}
// 10. Dọn Rác: 10 hàng rác sẵn; thắng khi hết rác
{
  const game = Engine.create({ seed: 13, mode: 'dig' }), g = game._g;
  ok(game.view().garbageLeft === 10, 'dig prefilled 10 garbage rows, got ' + game.view().garbageLeft);
  clearBoard(g); fillRow(g, H - 1, 0, () => ({ c: 'garbage', s: null }));
  g.piece = { type: 'I', rot: 1, x: -2, y: H - 4, special: null }; game._lock(); settle(game, 500);
  ok(g.mode === 'over' && g.result === 'win', 'dig win when garbage gone, got ' + g.result);
  const g3 = Engine.create({ seed: 14, mode: 'dig' }); g3._g.time = C.ACTS[2] + 1; g3._g.chrono = 1e9; settle(g3, 60000);
  ok(g3.view().garbageIn === null && !g3.drainEvents().some(e => e.type === 'GARBAGE_RISE'), 'dig has no timed garbage');
}
// 11. Bão Năng Lượng: Fever không tắt, hết 120 s thì kết thúc theo thời gian
{
  const game = Engine.create({ seed: 15, mode: 'storm' }), g = game._g; g.chrono = 1e9;
  settle(game, 5000);
  ok(g.fever > 0 && game.view().timeLeft > 100000, 'storm fever stays on');
  for (let i = 0; i < 125000 / 100 && g.mode !== 'over'; i++) game.update(100);
  ok(g.mode === 'over' && g.result === 'time', 'storm ends by time, got ' + g.result);
}
// 12. Sinh Tồn: vào Hồi 3 ngay, thời gian tính từ 0, chu kỳ rác rút ngắn dần
{
  const game = Engine.create({ seed: 16, mode: 'survival' }), g = game._g;
  ok(game.view().act === 3 && game.view().time === 0, 'survival starts at act 3, time 0');
  ok(game.view().garbageIn === 45000, 'survival first garbage interval 45s, got ' + game.view().garbageIn);
  g.time = 180000 + 90000; g.garbageTimer = 0;
  ok(game.view().garbageIn === 30000, 'survival garbage ramp to 30s, got ' + game.view().garbageIn);
  g.time = 180000 + 600000;
  ok(game.view().garbageIn === 20000, 'survival garbage floor 20s');
}
// 13. Hàng Ngày: cùng pieceSeed -> cùng chuỗi gạch dù Fever khác nhau
{
  const seq = (fever, rndSeed) => {
    const game = Engine.create({ mode: 'daily', pieceSeed: 20261202, seed: rndSeed }), g = game._g; if (fever) g.fever = 1e9;
    const out = [];
    for (let i = 0; i < 30; i++) { clearBoard(g); out.push(g.piece.type); game.cmd('hardDrop'); settle(game, 30); }
    return out.join('');
  };
  const a = seq(false, 1), b = seq(true, 2), c = seq(false, 3);
  ok(a === b && a === c, 'daily same piece sequence');
}
// 14. Đánh Đổi: thẻ ra mỗi 10 hàng, mỗi thẻ kèm lời nguyền, chọn thẻ thì dính lời nguyền
{
  const game = Engine.create({ seed: 17, mode: 'trade' }), g = game._g; g.lines = 9;
  clearOneRow(game);
  ok(g.mode === 'perk', 'trade perk at 10 lines');
  const offer = g.perkOffer.slice(), map = game.view().perkCurse;
  ok(offer.every(k => map[k]) && new Set(offer.map(k => map[k])).size === offer.length, 'each perk has a distinct curse');
  const chosen = offer[0], curse = map[chosen]; game.choosePerk(0);
  ok(g.perks[chosen] && g.curses[curse] && game.view().curses[curse], 'curse applied with perk');
  ok(Engine.create({ seed: 18, mode: 'trade' }).view().act === 1, 'trade starts act 1');
  const t2 = Engine.create({ seed: 19, mode: 'trade' }); t2._g.time = C.ACTS[1];
  ok(t2.view().garbageIn !== null, 'trade garbage from act 2');
  const t3 = Engine.create({ seed: 20, mode: 'trade' }); t3._g.curses.nohold = true; t3.cmd('hold');
  ok(t3.view().hold === null && t3.view().noHold, 'nohold curse blocks hold');
  const t4 = Engine.create({ seed: 21, mode: 'trade' }); t4._g.curses.blind = true; ok(t4.view().noGhost, 'blind curse hides ghost');
  const t5 = Engine.create({ seed: 22, mode: 'trade' }), base = t5._g.speedLevel; t5._g.curses.heavy = true; t5._g.curses.rush = true;
  t5._g.time = C.ACTS[1]; t5._g.garbageTimer = 0; ok(t5.view().garbageIn === 35000, 'rush curse shortens garbage by 10s, got ' + t5.view().garbageIn);
}
// 15. Đấu Với Máy: xóa 2 hàng gửi 1 hàng rác; rác nhận được dâng 1 lượt cùng một lỗ; bù trừ với rác đang chờ
{
  const a = Engine.create({ seed: 23, mode: 'versus' });
  clearTwoRows(a);
  const atk = a.drainEvents().find(e => e.type === 'ATTACK');
  ok(atk && atk.n === 1, 'versus clear 2 rows sends 1');
  const b = Engine.create({ seed: 24, mode: 'versus' }), gb = b._g; clearBoard(gb);
  b.receiveGarbage(2); ok(b.view().incoming === 2, 'incoming queued');
  gb.piece = { type: 'O', rot: 0, x: 3, y: H - 2, special: null }; b._lock(); settle(b, 400);
  const rows = [H - 1, H - 2].map(r => gb.board[r].filter(c => c && c.c === 'garbage').length);
  ok(rows[0] === 9 && rows[1] === 9 && b.view().incoming === 0, 'received 2 garbage rows');
  const holes = [H - 1, H - 2].map(r => gb.board[r].findIndex(c => !c || c.c !== 'garbage'));
  ok(holes[0] === holes[1], 'same hole in both rows');
  const c = Engine.create({ seed: 25, mode: 'versus' }); c.receiveGarbage(1); clearTwoRows(c);
  ok(!c.drainEvents().some(e => e.type === 'ATTACK') && c.view().incoming === 0, 'attack cancels incoming');
  const v = Engine.create({ seed: 27, mode: 'versus' }); let sp = 0;
  for (let i = 0; i < 40; i++) { clearBoard(v._g); if (v._g.piece.special) sp++; v.cmd('hardDrop'); settle(v, 30); }
  ok(sp === 0 && v._g.energy === 0 && v._g.fever === 0, 'versus has no special cells / fever');
  const d = Engine.create({ seed: 26, mode: 'versus' }); d.forceEnd('win'); ok(d._g.mode === 'over' && d.view().result === 'win', 'forceEnd');
  d.receiveGarbage(3); ok(d.view().incoming === 0, 'no incoming after end');
}


// 16. Bot: chơi một mình 3 phút ảo ở mức Khó không chết sớm, xóa nhiều hàng; Dễ yếu hơn Khó
{
  const Bot = require('../js/bot.js');
  const run = lvl => {
    const game = Engine.create({ seed: 31, mode: 'versus' }), bot = Bot.create(game, lvl, (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })());
    for (let i = 0; i < 180000 / 16 && game._g.mode !== 'over'; i++) { bot.update(16); game.update(16); game.drainEvents(); }
    return { lines: game._g.lines, over: game._g.mode === 'over', time: game._g.time };
  };
  const hard = run('hard'), easy = run('easy');
  ok(hard.lines >= 40 && !hard.over, 'bot hard clears >=40 lines in 3 min, got ' + hard.lines + (hard.over ? ' (over)' : ''));
  ok(easy.lines < hard.lines, 'bot easy slower than hard: ' + easy.lines + ' vs ' + hard.lines);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
