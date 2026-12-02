// ===== MODULE: UI — màn hình DOM: tải, menu, cài đặt, tạm dừng, chọn thẻ, game over. Phụ thuộc: I18N, Assets, Store =====
// API: UI.init(stage, handlers) · UI.show(name, data) · UI.hide() · UI.current
// Màn: loading, menu, modes (chọn chế độ), settings, pause, perk, over
(function (root) {
  const t = (k, v) => root.I18N.t(k, v);
  let layerEl, handlers, current = null, lastData = null, perkSel = -1;

  const mmss = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const btn = (id, label, cls) => `<button class="btn ${cls || ''}" data-act="${id}">${esc(label)}</button>`;
  const langToggle = () => `<div class="lang">${['vi', 'en'].map(l => `<button class="chip ${root.I18N.lang === l ? 'on' : ''}" data-act="lang" data-lang="${l}">${l === 'vi' ? 'TIẾNG VIỆT' : 'ENGLISH'}</button>`).join('')}</div>`;

  const metricOf = mode => root.CONFIG.MODES[mode || 'classic'].metric;
  // Giá trị xếp hạng của một ván: điểm hoặc thời gian, tùy chế độ
  const valueText = (r, mode) => metricOf(mode) === 'score' ? r.score.toLocaleString('vi-VN') : mmss(r.time);
  function boardTable(mode) {
    const b = root.Store.list(mode);
    if (!b.length) return `<p class="muted">${t('empty_board')}</p>`;
    const score = metricOf(mode) === 'score';
    return `<table class="lb">${b.map((r, i) => `<tr><td>#${i + 1}</td><td class="num">${valueText(r, mode)}</td><td>${r.lines} ${t('lines')}</td><td>${score ? mmss(r.time) : r.score.toLocaleString('vi-VN')}</td></tr>`).join('')}</table>`;
  }
  function modeCard(id) {
    const top = root.Store.list(id)[0], lv = root.Store.get().settings.bot;
    const bots = id === 'versus' ? `<div class="lang">${['easy', 'normal', 'hard'].map(l => `<button class="chip ${lv === l ? 'on' : ''}" data-act="bot" data-level="${l}">${t('bot_' + l)}</button>`).join('')}</div>` : '';
    return `<div class="mode" data-act="mode" data-mode="${id}">
        <h4>${t('mode_' + id + '_name')}</h4><p>${t('mode_' + id + '_desc')}</p>${bots}
        <div class="mbest">${t('mode_best')}: ${top ? valueText(top, id) : t('mode_none')}</div></div>`;
  }

  const SCREENS = {
    loading: d => `<div class="panel center"><h2>${t('loading')}</h2><div class="bar"><i style="width:${Math.round((d && d.p || 0) * 100)}%"></i></div></div>`,
    menu: () => {
      const logo = root.Assets.paths['logo_' + root.I18N.lang];
      return `<div class="panel menu">
        <img class="logo" src="${logo}" alt="TETRA PULSE">
        ${langToggle()}
        <p class="intro">${esc(t('intro'))}</p>
        ${btn('play', t('play'), 'primary')}
        ${btn('modes', t('modes_btn'))}
        ${btn('settings', t('settings'))}
        ${root.Promo.html('promo-in')}
        <h3>${t('leaderboard')} · ${t('best')}: ${root.Store.get().best.toLocaleString('vi-VN')}</h3>
        ${boardTable()}
        <p class="keys"><b>${t('keys_title')}</b><br>${esc(t('keys'))}</p>
      </div>`;
    },
    modes: () => `<div class="panel">
        <h2>${t('modes_title')}</h2>
        ${root.CONFIG.MODE_ORDER.map(modeCard).join('')}
        ${btn('menu', t('back'))}
      </div>`,
    settings: () => {
      const s = root.Store.get().settings;
      const row = (k, label) => `<div class="row"><span>${t(label)}</span><button class="chip ${s[k] ? 'on' : ''}" data-act="toggle" data-key="${k}">${s[k] ? t('on') : t('off')}</button></div>`;
      const pick = (k, label, opts) => `<div class="row"><span>${t(label)}</span><div class="lang">${opts.map(([v, tx]) => `<button class="chip sm ${s[k] === v ? 'on' : ''}" data-act="set" data-key="${k}" data-val="${v}">${t(tx)}</button>`).join('')}</div></div>`;
      return `<div class="panel">
        <h2>${t('settings')}</h2>
        <div class="row"><span>${t('language')}</span>${langToggle()}</div>
        ${row('sound', 'sound')}${row('voice', 'voice')}${row('loops', 'loops')}${row('reduced', 'reduced_fx')}${row('ghost', 'ghost_pred')}
        ${pick('padSize', 'pad_size', [['S', 'size_s'], ['L', 'size_l'], ['XL', 'size_xl']])}${pick('hand', 'pad_hand', [['R', 'hand_r'], ['L', 'hand_l']])}${row('vibrate', 'vibrate')}
        ${btn('back', t('back'))}
      </div>`;
    },
    pause: () => `<div class="panel center">
        <h2>${t('pause')}</h2>
        ${btn('resume', t('resume'), 'primary')}
        ${btn('settings', t('settings'))}
        ${btn('home', t('home'))}
        <p class="keys">${esc(t('keys'))}</p>
      </div>`,
    perk: d => `<div class="perk-wrap">
        <h2 class="gold">${t('choose_perk')}</h2>
        <p class="hint">${t('choose_hint')}</p>
        <p class="hint kbdhint">${t('perk_keys')}</p>
        ${d.options.map((k, i) => `<div class="card ${perkSel === i ? 'sel' : ''}" data-act="pick" data-i="${i}">
            <img src="${root.Assets.paths['perk_' + k]}" alt="">
            <div><h4><span class="kbd">${i + 1}</span>${t('perk_' + k + '_name')}</h4><p>${t('perk_' + k + '_desc')}</p>${d.curses && d.curses[k] ? `<p class="curse">☠ ${t('curse_label')}: ${t('curse_' + d.curses[k])}</p>` : ''}</div></div>`).join('')}
        <button class="confirm" data-act="confirm" ${perkSel < 0 ? 'disabled' : ''}>${t('activate')}</button>
      </div>`,
    over: d => {
      const mode = d.modeId || 'classic', vs = mode === 'versus';
      const title = d.result === 'win' ? (vs ? t('res_vs_win') : t('res_win')) : d.result === 'time' ? t('res_time') : (vs ? t('res_vs_lose') : t('game_over'));
      const good = d.result === 'win' || d.result === 'time';
      return `<div class="panel center">
        ${mode !== 'classic' ? `<p class="muted">${t('mode_' + mode + '_name')}</p>` : ''}
        <h2 class="${good ? 'gold' : 'red'}">${title}</h2>
        ${d.isBest ? `<div class="record">${t('new_record')}</div>` : ''}
        <div class="big">${valueText(d, mode)}</div>
        <div class="stats">
          ${metricOf(mode) === 'score' ? '' : `<span>${t('score')}</span><b>${d.score.toLocaleString('vi-VN')}</b>`}
          <span>${t('lines')}</span><b>${d.lines}</b>
          ${metricOf(mode) === 'score' ? `<span>${t('time')}</span><b>${mmss(d.time)}</b>` : ''}
          <span>${t('max_combo')}</span><b>${d.stats.maxCombo}</b>
          <span>${t('quads')}</span><b>${d.stats.quads}</b>
          <span>${t('pieces')}</span><b>${d.stats.pieces}</b>
          <span>${t('perks_owned')}</span><b>${d.perkNames || t('none')}</b>
        </div>
        ${btn('retry', t('retry'), 'primary')}
        ${btn('modes', t('modes_btn'))}
        ${btn('home', t('home'))}
        ${root.Promo.html('promo-in')}
        <h3>${t('leaderboard')}</h3>${boardTable(mode)}
      </div>`;
    }
  };

  const UI = {
    get current() { return current; },
    init(stage, h) {
      handlers = h;
      layerEl = document.createElement('div'); layerEl.id = 'ui'; stage.appendChild(layerEl);
      layerEl.addEventListener('click', e => {
        const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
        const act = el.dataset.act;
        if (act === 'lang') { handlers.onLang(el.dataset.lang); return; }
        if (act === 'toggle') { handlers.onToggle(el.dataset.key); UI.show(current, lastData); return; }
        if (act === 'set') { handlers.onSet(el.dataset.key, el.dataset.val); UI.show(current, lastData); return; }
        if (act === 'bot') { handlers.onBot(el.dataset.level); UI.show(current, lastData); return; }
        if (act === 'mode') { handlers.onMode(el.dataset.mode); return; }
        if (act === 'pick') { UI.pick(+el.dataset.i); return; }
        if (act === 'confirm') { UI.confirm(); return; }
        handlers.onClick(act);
      });
      root.I18N.onChange(() => { if (current) UI.show(current, lastData); });
    },
    show(name, data) {
      if (name === 'perk' && current !== 'perk') perkSel = -1;
      current = name; lastData = data;
      layerEl.innerHTML = SCREENS[name](data || {});
      layerEl.className = 'show ' + name;
    },
    // Chọn / xác nhận thẻ (dùng chung cho chuột và phím 1-3 / Enter)
    pick(i) {
      if (current !== 'perk' || !lastData || !lastData.options[i]) return;
      perkSel = i; handlers.onPerkHover && handlers.onPerkHover(); UI.show('perk', lastData);
    },
    confirm() {
      if (current !== 'perk' || perkSel < 0) return;
      const i = perkSel; perkSel = -1; handlers.onPerk(i);
    },
    hide() { current = null; layerEl.className = ''; layerEl.innerHTML = ''; }
  };
  root.UI = UI;
})(window);
