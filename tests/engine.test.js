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
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
