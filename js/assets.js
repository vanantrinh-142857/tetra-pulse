// ===== MODULE: ASSETS — nạp ảnh (không phụ thuộc module khác) =====
// API: Assets.load(onProgress) -> Promise; Assets.img(key) -> HTMLImageElement|null
(function (root) {
  const A = 'assets/';
  const list = {};
  ['cyan', 'blue', 'purple', 'red', 'orange', 'yellow', 'green', 'bomb', 'beam', 'chrono', 'wild', 'garbage', 'ghost']
    .forEach(k => list['tile_' + k] = A + 'tiles/' + k + '.png');
  ['00_backdrop', '10_board', '50_reactor_frame', '60_hud_panels', '70_controls'].forEach(k => list['layer_' + k] = A + 'layers/' + k + '.png');
  list.panel_perk = A + 'panels/perk.png';
  list.panel_confirm = A + 'panels/confirm.png';
  ['minimalist', 'greedy', 'insurance', 'magnet'].forEach(k => list['perk_' + k] = A + 'icons/perk_' + k + '.png');
  list.fx_danger = A + 'fx/danger_vignette.png';
  list.fx_row = A + 'fx/row_clear_flash.png';
  list.energy_fill = A + 'fx/energy_fill.png';
  list.logo_vi = A + 'locales/vi/hud_logo.png';
  list.logo_en = A + 'locales/en/hud_logo.png';
  ['bomb', 'beam', 'chrono', 'wild', 'quad_clear', 'fever', 'insurance', 'garbage_rise', 'hard_drop', 'line_clear',
    'perk_offer', 'perk_select', 'magnet_pull', 'game_over', 'combo'].forEach(k => list['sheet_' + k] = A + 'sheets/' + k + '_4x2.png');
  ['bomb', 'beam', 'chrono', 'wild', 'quad_clear', 'fever', 'insurance', 'garbage_rise', 'perk_select', 'magnet_pull', 'game_over', 'combo', 'danger']
    .forEach(k => { list['banner_vi_' + k] = A + 'banners/vi/' + k + '.png'; list['banner_en_' + k] = A + 'banners/en/' + k + '.png'; });

  const imgs = {};
  const Assets = {
    paths: list,
    load(onProgress) {
      const keys = Object.keys(list); let done = 0;
      return Promise.all(keys.map(k => new Promise(res => {
        const im = new Image();
        im.onload = () => { imgs[k] = im; done++; onProgress && onProgress(done / keys.length); res(); };
        im.onerror = () => { done++; onProgress && onProgress(done / keys.length); res(); }; // thiếu ảnh -> vẽ dự phòng
        im.src = list[k];
      })));
    },
    img(k) { return imgs[k] || null; }
  };
  root.Assets = Assets;
})(window);
