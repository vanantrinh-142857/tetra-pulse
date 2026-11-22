// ===== MODULE: STORE — lưu điểm cao, bảng xếp hạng, cài đặt (localStorage, an toàn khi bị chặn) =====
// API: Store.get() -> {best, board[], settings{}} · Store.save(data) · Store.addRun(run) -> {rank, isBest}
(function (root) {
  const KEY = root.CONFIG.STORAGE_KEY;
  const DEF = () => ({ best: 0, board: [], settings: { lang: 'vi', sound: true, voice: true, loops: true, reduced: false } });
  let mem = null;
  const Store = {
    get() {
      if (mem) return mem;
      try { mem = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { mem = DEF(); }
      mem.settings = Object.assign(DEF().settings, mem.settings);
      return mem;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* bộ nhớ trình duyệt bị chặn: giữ trong RAM */ } },
    addRun(run) {
      const d = Store.get();
      const isBest = run.score > d.best;
      if (isBest) d.best = run.score;
      d.board.push(run);
      d.board.sort((a, b) => b.score - a.score);
      d.board = d.board.slice(0, 5);
      Store.save();
      return { rank: d.board.indexOf(run) + 1, isBest };
    }
  };
  root.Store = Store;
})(window);
