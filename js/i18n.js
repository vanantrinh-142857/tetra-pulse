// ===== MODULE: I18N — toàn bộ chữ hiển thị VI / EN. Phụ thuộc: CONFIG (khóa lưu) =====
// API: I18N.t(key, vars), I18N.lang, I18N.set(lang), I18N.onChange(fn)
(function (root) {
  const S = {
    vi: {
      title: 'TETRA PULSE', subtitle: 'LÕI NĂNG LƯỢNG',
      score: 'ĐIỂM', lines: 'HÀNG', hold: 'GIỮ', next: 'TIẾP',
      left: 'TRÁI', right: 'PHẢI', rotate: 'XOAY', hard_drop: 'THẢ NHANH',
      warmup: 'KHỞI ĐỘNG', acceleration: 'TĂNG TỐC', crisis: 'KHỦNG HOẢNG', endless: 'SINH TỬ', overdrive: 'SIÊU BÙNG NỔ',
      choose_perk: 'CHỌN BỔ TRỢ', choose_hint: 'Chọn một thẻ cho hành trình tiếp theo.', activate: 'KÍCH HOẠT',
      perk_minimalist_name: 'KỸ SƯ TỐI GIẢN', perk_minimalist_desc: '+50% điểm khi xóa 1 hoặc 2 hàng.',
      perk_greedy_name: 'KẺ THAM LAM', perk_greedy_desc: 'Xóa 4 hàng: dọn thêm 2 hàng dưới đáy.',
      perk_insurance_name: 'BẢO HIỂM SINH MỆNH', perk_insurance_desc: 'Cứu lõi 1 lần: xóa 5 hàng trên cùng.',
      perk_magnet_name: 'TỪ TRƯỜNG', perk_magnet_desc: 'Hút nhẹ khối gạch về khoảng trống phù hợp.',
      combo: 'LIÊN HOÀN', pressure: 'ÁP SUẤT +1', score_double: 'ĐIỂM ×2', chrono: 'NGƯNG ĐỌNG',
      play: 'CHƠI NGAY', settings: 'CÀI ĐẶT', retry: 'CHƠI LẠI', home: 'TRANG CHỦ',
      pause: 'TẠM DỪNG', resume: 'TIẾP TỤC', game_over: 'LÕI MẤT KIỂM SOÁT', best: 'CAO NHẤT', new_record: 'KỶ LỤC MỚI',
      sound: 'ÂM THANH', voice: 'GIỌNG ĐỌC (EN)', loops: 'NHẠC NỀN HIỆU ỨNG', language: 'NGÔN NGỮ', reduced_fx: 'GIẢM HIỆU ỨNG',
      back: 'QUAY LẠI', on: 'BẬT', off: 'TẮT', ready: 'SẴN SÀNG?',
      leaderboard: 'BẢNG XẾP HẠNG', time: 'THỜI GIAN', max_combo: 'COMBO CAO NHẤT', quads: 'XÓA 4 HÀNG', pieces: 'KHỐI GẠCH',
      perks_owned: 'BỔ TRỢ', none: '—', empty_board: 'Chưa có lượt chơi nào.',
      act: 'HỒI {n}', garbage_in: '{label} · {t}', insurance_ready: 'BẢO HIỂM SẴN SÀNG',
      keys_title: 'ĐIỀU KHIỂN',
      keys: '← → / A D di chuyển · ↑ / W / X xoay · Z xoay ngược · ↓ / S rơi nhanh · Space thả nhanh · C / Shift giữ · P / Esc tạm dừng · Enter bắt đầu',
      kp_title: 'BÀN PHÍM', kp_move: 'Di chuyển', kp_rotate: 'Xoay', kp_rotate_back: 'Xoay ngược', kp_soft: 'Rơi nhanh',
      kp_hard: 'Thả nhanh', kp_hold: 'Giữ khối', kp_pause: 'Tạm dừng', kp_enter: 'Bắt đầu / Xác nhận', kp_perk: 'Chọn thẻ',
      perk_keys: 'Phím 1 · 2 · 3 để chọn, Enter để kích hoạt.',
      intro: 'Xếp gạch để giữ lõi phản ứng ổn định. Gạch đặc biệt: Bomb nổ 3×3, Laser xóa cột, Chrono ngưng rơi 8 giây, Cộng Hưởng tự lấp ô trống. Đầy năng lượng sẽ bật Fever: điểm ×2 trong 15 giây. Cứ mỗi 15 hàng được chọn một thẻ bổ trợ. Từ Hồi 3, cứ 45 giây hàng rác sẽ đẩy từ đáy lên.',
      special_bomb: 'BOMB', special_beam: 'LASER', special_chrono: 'CHRONO', special_wild: 'CỘNG HƯỞNG',
      loading: 'Đang tải tài nguyên…',
      ad_tag: 'QUẢNG CÁO', ad_name: 'EasyPDF: Docs, CAD & 3D Viewer',
      ad_tagline: 'Sửa PDF và file Office, mở bản vẽ DWG/DXF và mô hình 3D IFC, có công cụ đo.',
      ad_f1: 'Xem, ghi chú, gộp và tách PDF', ad_f2: 'Mở và sửa Word, Excel, PowerPoint',
      ad_f3: 'Bản vẽ CAD và mô hình 3D, đo đạc ngay', ad_f4: 'Quét tài liệu, OCR; chạy offline, không cần tài khoản',
      ad_cta: 'TẢI TRÊN GOOGLE PLAY', ad_scan: 'Quét mã QR hoặc bấm vào thẻ này'
    },
    en: {
      title: 'TETRA PULSE', subtitle: 'ENERGY CORE',
      score: 'SCORE', lines: 'LINES', hold: 'HOLD', next: 'NEXT',
      left: 'LEFT', right: 'RIGHT', rotate: 'ROTATE', hard_drop: 'HARD DROP',
      warmup: 'WARM-UP', acceleration: 'ACCELERATION', crisis: 'CORE CRISIS', endless: 'ENDLESS', overdrive: 'OVERDRIVE',
      choose_perk: 'CHOOSE A PERK', choose_hint: 'Pick one card for the run ahead.', activate: 'ACTIVATE',
      perk_minimalist_name: 'MINIMALIST ENGINEER', perk_minimalist_desc: '+50% score for 1- or 2-line clears.',
      perk_greedy_name: 'GREEDY', perk_greedy_desc: 'Quad clear: also clears 2 bottom rows.',
      perk_insurance_name: 'LIFE INSURANCE', perk_insurance_desc: 'Save the core once: clear the top 5 rows.',
      perk_magnet_name: 'MAGNETIC FIELD', perk_magnet_desc: 'Gently pulls pieces toward a fitting gap.',
      combo: 'COMBO', pressure: 'PRESSURE +1', score_double: 'SCORE ×2', chrono: 'CHRONO',
      play: 'PLAY NOW', settings: 'SETTINGS', retry: 'RETRY', home: 'HOME',
      pause: 'PAUSED', resume: 'RESUME', game_over: 'CORE BREACH', best: 'BEST', new_record: 'NEW RECORD',
      sound: 'SOUND', voice: 'VOICE (EN)', loops: 'EFFECT LOOPS', language: 'LANGUAGE', reduced_fx: 'REDUCED FX',
      back: 'BACK', on: 'ON', off: 'OFF', ready: 'READY?',
      leaderboard: 'LEADERBOARD', time: 'TIME', max_combo: 'MAX COMBO', quads: 'QUAD CLEARS', pieces: 'PIECES',
      perks_owned: 'PERKS', none: '—', empty_board: 'No runs yet.',
      act: 'ACT {n}', garbage_in: '{label} · {t}', insurance_ready: 'INSURANCE READY',
      keys_title: 'CONTROLS',
      keys: '← → / A D move · ↑ / W / X rotate · Z rotate back · ↓ / S soft drop · Space hard drop · C / Shift hold · P / Esc pause · Enter start',
      kp_title: 'KEYBOARD', kp_move: 'Move', kp_rotate: 'Rotate', kp_rotate_back: 'Rotate back', kp_soft: 'Soft drop',
      kp_hard: 'Hard drop', kp_hold: 'Hold', kp_pause: 'Pause', kp_enter: 'Start / Confirm', kp_perk: 'Pick perk',
      perk_keys: 'Press 1 · 2 · 3 to choose, Enter to activate.',
      intro: 'Stack blocks to keep the reactor core stable. Special cells: Bomb blasts 3×3, Laser clears a column, Chrono freezes gravity for 8 s, Wild fills an empty cell. A full energy bar triggers Fever: ×2 score for 15 s. Every 15 lines you pick a perk. From Act 3, a garbage row rises from the bottom every 45 s.',
      special_bomb: 'BOMB', special_beam: 'LASER', special_chrono: 'CHRONO', special_wild: 'WILD',
      loading: 'Loading assets…',
      ad_tag: 'AD', ad_name: 'EasyPDF: Docs, CAD & 3D Viewer',
      ad_tagline: 'Edit PDF and Office files, open DWG/DXF drawings and 3D IFC models, with measuring tools.',
      ad_f1: 'View, annotate, merge and split PDFs', ad_f2: 'Open and edit Word, Excel, PowerPoint',
      ad_f3: 'CAD drawings and 3D models, measure on the spot', ad_f4: 'Document scan, OCR; works offline, no account needed',
      ad_cta: 'GET IT ON GOOGLE PLAY', ad_scan: 'Scan the QR code or tap this card'
    }
  };
  const listeners = [];
  const I18N = {
    lang: 'vi',
    t(key, vars) {
      let s = (S[I18N.lang] && S[I18N.lang][key]) || S.vi[key] || key;
      if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
      return s;
    },
    set(lang) { if (!S[lang]) return; I18N.lang = lang; listeners.forEach(f => f(lang)); },
    onChange(fn) { listeners.push(fn); }
  };
  root.I18N = I18N;
})(window);
