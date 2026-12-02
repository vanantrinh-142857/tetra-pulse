// ===== MODULE: CONFIG — hằng số dùng chung (không phụ thuộc module nào) =====
(function (root) {
  const CONFIG = {
    COLS: 10, ROWS: 20, HIDDEN: 2,               // 2 hàng ẩn phía trên vạch đỏ
    STAGE_W: 1080, STAGE_H: 2400,
    BOARD: { x: 90, y: 280, cell: 90 },
    SPECIAL_RATE: 0.15,                          // 85% thường / 15% đặc biệt
    SPECIAL_KINDS: ['bomb', 'beam', 'chrono', 'wild'],
    CHRONO_MS: 8000, FEVER_MS: 15000,
    PERK_EVERY: 15,
    GARBAGE_EVERY_MS: 45000, GARBAGE_WARN_MS: 3000,
    ACTS: [0, 90000, 180000, 360000],            // mốc bắt đầu Hồi 1..4 (ms)
    GARBAGE_FROM_ACT: 3,
    GRAVITY: { base: 900, factor: 0.88, stepMs: 30000, min: 70 },
    SOFT_DROP_MS: 40,
    LOCK_DELAY_MS: 500, LOCK_RESETS: 15,
    HITSTOP_MS: 60, CLEAR_ANIM_MS: 300,
    LINE_SCORE: [0, 100, 300, 500, 800],
    COMBO_STEP: 0.5,                             // hệ số combo: 1 + 0.5*(combo-1)
    EFFECT_CELL_SCORE: 10,
    ENERGY_PER_LINE: 8, ENERGY_PER_COMBO: 2,
    INSURANCE_ROWS: 5, GREEDY_ROWS: 2,
    DANGER_HEIGHT: 16,                           // 80% của 20 hàng
    PIECE_COLORS: { I: 'cyan', J: 'blue', L: 'orange', O: 'yellow', S: 'green', T: 'purple', Z: 'red' },
    // Lấy từ tetrominoes.json của gói asset (lưới 4x4, [x,y])
    SHAPES: {
      I: [[[0,1],[1,1],[2,1],[3,1]], [[2,0],[2,1],[2,2],[2,3]], [[3,2],[2,2],[1,2],[0,2]], [[1,3],[1,2],[1,1],[1,0]]],
      J: [[[0,0],[0,1],[1,1],[2,1]], [[2,0],[1,0],[1,1],[1,2]], [[2,2],[2,1],[1,1],[0,1]], [[0,2],[1,2],[1,1],[1,0]]],
      L: [[[2,0],[0,1],[1,1],[2,1]], [[2,2],[1,0],[1,1],[1,2]], [[0,2],[2,1],[1,1],[0,1]], [[0,0],[1,2],[1,1],[1,0]]],
      O: [[[1,0],[2,0],[1,1],[2,1]], [[1,0],[2,0],[1,1],[2,1]], [[1,0],[2,0],[1,1],[2,1]], [[1,0],[2,0],[1,1],[2,1]]],
      S: [[[1,0],[2,0],[0,1],[1,1]], [[1,0],[1,1],[2,1],[2,2]], [[1,1],[2,1],[0,2],[1,2]], [[0,0],[0,1],[1,1],[1,2]]],
      T: [[[1,0],[0,1],[1,1],[2,1]], [[1,0],[1,1],[2,1],[1,2]], [[0,1],[1,1],[2,1],[1,2]], [[1,0],[0,1],[1,1],[1,2]]],
      Z: [[[0,0],[1,0],[1,1],[2,1]], [[2,0],[2,1],[1,1],[1,2]], [[0,1],[1,1],[1,2],[2,2]], [[1,0],[1,1],[0,1],[0,2]]]
    },
    KICKS: [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]],
    PERKS: ['minimalist', 'greedy', 'insurance', 'magnet'],
    // Chế độ chơi. Khóa thiếu = dùng luật gốc (classic). metric: score | timeAsc (ít là tốt) | timeDesc (nhiều là tốt)
    MODE_ORDER: ['classic', 'sprint', 'survival', 'dig', 'storm', 'daily', 'trade', 'versus'],
    MODES: {
      classic: { metric: 'score' },
      sprint: { metric: 'timeAsc', goalLines: 40, noPerks: true, noGarbage: true },
      survival: { metric: 'timeDesc', startTime: 180000, garbageRamp: { min: 20000, step: 5000, everyMs: 30000 } },
      dig: { metric: 'timeAsc', prefillGarbage: 10, noPerks: true, noGarbage: true },
      storm: { metric: 'score', feverForever: true, timeLimit: 120000, noPerks: true, noGarbage: true,
        gravity: { base: 600, factor: 0.9, stepMs: 20000, min: 60 } },
      daily: { metric: 'score', daily: true },
      trade: { metric: 'score', perkEvery: 10, curses: true, garbageFromAct: 2 },
      versus: { metric: 'score', noPerks: true, noGarbage: true, noSpecials: true, versus: true }   // đấu công bằng: không ô đặc biệt/Fever, máy không đoán được hiệu ứng
    },
    CURSES: ['rush', 'blind', 'heavy', 'nohold'],   // lời nguyền của chế độ Đánh Đổi
    CURSE_RUSH_MS: 10000, CURSE_HEAVY_LEVELS: 3,
    ATTACK: [0, 0, 1, 2, 4],                          // số hàng rác gửi đối thủ theo số hàng xóa (Đấu Với Máy)
    BOT_LEVELS: {                                      // step/think = ms giữa hai thao tác / trước khi xử lý khối mới; top+slip = xác suất chọn nước thứ 2..top
      easy: { step: 260, think: 260, top: 3, slip: 0.5 }, normal: { step: 130, think: 120, top: 2, slip: 0.15 }, hard: { step: 55, think: 40, top: 1, slip: 0 } },
    STORAGE_KEY: 'tetra_pulse_v1'
  };
  root.CONFIG = CONFIG;
  if (typeof module !== 'undefined') module.exports = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
