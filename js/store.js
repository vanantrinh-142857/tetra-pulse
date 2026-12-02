// ===== MODULE: STORE — lưu điểm cao, bảng xếp hạng theo chế độ, cài đặt (localStorage, an toàn khi bị chặn) =====
// API: Store.get() -> {best, board[], boards{}, settings{}} · Store.save() · Store.addRun(run, mode) -> {rank, isBest}
//      Store.list(mode) -> top 5 của chế độ · Store.valueOf(run, mode) · Store.today() -> số YYYYMMDD theo giờ máy
// Cổ điển dùng board/best như bản cũ (không mất dữ liệu cũ); chế độ khác nằm trong boards[mode].
(function (root) {
  const C = root.CONFIG, KEY = C.STORAGE_KEY;
  const DEF = () => ({ best: 0, board: [], boards: {}, settings: { lang: 'vi', sound: true, voice: true, loops: true, reduced: false, ghost: false, bot: 'normal', padSize: 'L', hand: 'R', vibrate: true } });
  const metricOf = mode => (C.MODES[mode] || C.MODES.classic).metric;
  let mem = null;
  const valueOf = (run, mode) => metricOf(mode) === 'score' ? run.score : run.time;
  const better = (mode) => { const m = metricOf(mode); return (a, b) => m === 'timeAsc' ? valueOf(a, mode) - valueOf(b, mode) : valueOf(b, mode) - valueOf(a, mode); };
  const Store = {
    get() {
      if (mem) return mem;
      try { mem = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { mem = DEF(); }
      mem.settings = Object.assign(DEF().settings, mem.settings);
      mem.boards = mem.boards || {};
      return mem;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* bộ nhớ trình duyệt bị chặn: giữ trong RAM */ } },
    today() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); },
    valueOf,
    list(mode) {
      const d = Store.get(); mode = mode || 'classic';
      let a = mode === 'classic' ? d.board : (d.boards[mode] || []);
      if (mode === 'daily') a = a.filter(r => r.day === Store.today());      // Hàng Ngày: chỉ tính hôm nay
      return a.slice(0, 5);
    },
    addRun(run, mode) {
      const d = Store.get(); mode = mode || 'classic';
      if (metricOf(mode) === 'timeAsc' && run.result !== 'win') return { rank: 0, isBest: false };   // Nước Rút / Dọn Rác: chỉ ván hoàn thành mới xếp hạng
      if (mode === 'classic') {
        const isBest = run.score > d.best;
        if (isBest) d.best = run.score;
        d.board.push(run);
        d.board.sort((a, b) => b.score - a.score);
        d.board = d.board.slice(0, 5);
        Store.save();
        return { rank: d.board.indexOf(run) + 1, isBest };
      }
      const arr = d.boards[mode] = d.boards[mode] || [];
      arr.push(run); arr.sort(better(mode));
      d.boards[mode] = arr.slice(0, mode === 'daily' ? 30 : 5);
      Store.save();
      const rank = Store.list(mode).indexOf(run) + 1;
      return { rank, isBest: rank === 1 && valueOf(run, mode) > 0 };
    }
  };
  root.Store = Store;
})(window);
