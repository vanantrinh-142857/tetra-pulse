// ===== MODULE: MAIN — trạng thái ứng dụng, vòng lặp khung hình, nối các module =====
// Trạng thái: loading -> menu -> countdown -> playing <-> paused -> over
(function (root) {
  const C = root.CONFIG;
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('game');
  let game = null, state = 'loading', countdown = 0, overTimer = 0, settingsFrom = 'menu', last = 0;

  // ---- Co giãn sân khấu 1080×2400 vừa màn hình ----
  function fit() {
    const s = Math.min(innerWidth / C.STAGE_W, innerHeight / C.STAGE_H);
    const left = (innerWidth - C.STAGE_W * s) / 2;
    stage.style.transform = `translate(${left}px, ${(innerHeight - C.STAGE_H * s) / 2}px) scale(${s})`;
    root.Sidebar.layout(left, C.STAGE_W * s);
  }
  addEventListener('resize', fit); fit();

  // ---- Cài đặt ----
  function applySettings() {
    const s = root.Store.get().settings;
    Object.assign(root.Audio2.settings, { sound: s.sound, voice: s.voice, loops: s.loops });
    root.FX.reduced = s.reduced;
    if (root.I18N.lang !== s.lang) root.I18N.set(s.lang);
    document.documentElement.lang = s.lang;
    if (!s.sound || !s.loops) root.Audio2.stopAll();
  }

  // ---- Luồng ván chơi ----
  function newGame() {
    root.FX.clear(); root.Director.reset(); root.Input.reset();
    game = root.Engine.create();
    state = 'countdown'; countdown = 3000;
    root.UI.hide();
    root.Audio2.voice('vo_ready', 9, 0);
    root.FX.text(root.I18N.t('ready'), 540, 1100, '#7dd3fc', 90);
  }
  function pause() {
    if (state !== 'playing') return;
    state = 'paused'; root.Input.reset();
    root.Audio2.stopAll(); root.Audio2.sfx('pause');
    root.UI.show('pause');
  }
  function resume() {
    state = 'playing'; root.UI.hide(); root.Audio2.sfx('resume');
    const v = game.view();
    root.Audio2.loop('fever_loop', v.fever > 0); root.Audio2.loop('chrono_loop', v.chrono > 0);
    root.Audio2.loop('danger_heartbeat', v.danger);
  }
  function home() { state = 'menu'; game = null; root.Director.reset(); root.FX.clear(); root.UI.show('menu'); }
  function finish() {
    const v = game.view();
    const run = { score: v.score, lines: v.lines, time: v.time, date: Date.now() };
    const res = root.Store.addRun(run);
    const perkNames = Object.keys(v.perks).filter(k => v.perks[k]).map(k => root.I18N.t('perk_' + k + '_name')).join(', ');
    if (res.isBest && v.score > 0) root.Audio2.voice('vo_new_record', 8, 0);
    root.UI.show('over', Object.assign({}, v, { isBest: res.isBest && v.score > 0, perkNames }));
  }

  // ---- Lệnh điều khiển ----
  // Phím tắt giao diện: Enter (bắt đầu / chơi lại / tiếp tục / xác nhận thẻ), 1–3 (chọn thẻ)
  function uiKey(c) {
    const u = root.UI.current;
    if (c === 'enter' && (u === 'menu' || u === 'over')) { root.Audio2.sfx('ui_click'); newGame(); }
    else if (c === 'enter' && u === 'pause') resume();
    else if (u === 'perk') { if (c === 'enter') root.UI.confirm(); else root.UI.pick(+c.slice(2) - 1); }
  }
  function onCmd(c) {
    if (c === 'enter' || c === 'ui1' || c === 'ui2' || c === 'ui3') { uiKey(c); return; }
    if (c === 'pause') { if (state === 'playing') pause(); else if (state === 'paused' && root.UI.current === 'pause') resume(); return; }
    if (state !== 'playing' || !game) return;
    game.cmd(c);
  }

  // ---- Vòng lặp ----
  function frame(now) {
    const dt = Math.min(50, now - (last || now)); last = now;
    if (state === 'countdown') {
      const before = Math.ceil(countdown / 1000);
      countdown -= dt;
      const after = Math.ceil(countdown / 1000);
      if (after !== before && after > 0) { root.FX.text(String(after), 540, 1150, '#fff', 160); root.Audio2.voice('vo_count_' + after, 9, 0); root.Audio2.sfx('ui_click'); }
      if (countdown <= 0) { state = 'playing'; root.Audio2.voice('vo_go', 9, 0); root.Audio2.sfx('ui_confirm'); }
    }
    if (state === 'playing') {
      root.Input.update(dt);
      game.update(dt);
      const v0 = game.view();
      game.drainEvents().forEach(e => root.Director.handle(e, v0));
      if (v0.mode === 'perk' && root.UI.current !== 'perk') { root.Input.reset(); root.UI.show('perk', { options: v0.perkOffer }); }
      if (v0.mode === 'over') { state = 'over'; overTimer = 1500; }
      root.Director.frame(v0);
    } else if (state === 'over' && overTimer > 0) {
      overTimer -= dt; if (overTimer <= 0) finish();
    }
    root.FX.update(dt);
    if (game) root.Render.draw(game.view(), now);
    else root.Render.draw(idleView(), now);
    requestAnimationFrame(frame);
  }
  let idle = null;
  function idleView() { if (!idle) idle = root.Engine.create({ seed: 7 }); return idle.view(); }

  // ---- Khởi động ----
  root.Render.init(canvas);
  root.UI.init(stage, {
    onClick(act) {
      root.Audio2.sfx('ui_click');
      if (act === 'play' || act === 'retry') newGame();
      else if (act === 'settings') { settingsFrom = root.UI.current; root.UI.show('settings'); }
      else if (act === 'back') root.UI.show(settingsFrom === 'pause' ? 'pause' : 'menu');
      else if (act === 'resume') resume();
      else if (act === 'home') home();
    },
    onLang(l) { root.Store.get().settings.lang = l; root.Store.save(); applySettings(); root.Audio2.sfx('ui_click'); },
    onToggle(k) { const s = root.Store.get().settings; s[k] = !s[k]; root.Store.save(); applySettings(); root.Audio2.sfx('ui_click'); },
    onPerkHover() { root.Audio2.sfx('perk_flip'); },
    onPerk(i) { root.UI.hide(); game.choosePerk(i); root.Audio2.sfx('ui_confirm'); }
  });
  root.Input.init(stage, onCmd);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  applySettings();
  root.UI.show('loading', { p: 0 });
  requestAnimationFrame(frame);
  root.Assets.load(p => { if (state === 'loading') root.UI.show('loading', { p }); }).then(() => { state = 'menu'; root.UI.show('menu'); });
  root.__tp = { get game() { return game; }, get state() { return state; } }; // cổng kiểm thử
})(window);
