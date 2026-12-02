# TETRA PULSE – Bản đồ module

Phiên bản: xem tệp `VERSION` (nơi duy nhất). Mở `index.html` là chạy, không cần server.

| Module | Tệp | Trách nhiệm | API công khai | Phụ thuộc | Kiểm thử |
|---|---|---|---|---|---|
| CONFIG | js/config.js | Hằng số: lưới, tỉ lệ, thời gian, điểm, hình khối (khớp tetrominoes.json); bảng chế độ `MODES`, lời nguyền, mức máy | `CONFIG.*` | – | tests/engine.test.js |
| I18N | js/i18n.js | Toàn bộ chữ VI/EN (game, bảng phím, quảng cáo) | `t(key,vars)`, `set(lang)`, `onChange(fn)`, `lang` | – | thủ công (menu ⇄ EN/VI) |
| PROMO | js/promo.js | Thẻ quảng cáo EasyPDF (QR + link Google Play) | `html(variant)`, `URL` | I18N | Chrome headless |
| STORE | js/store.js | Điểm cao, top 5 theo chế độ, cài đặt gồm `ghost`, `bot` (localStorage, an toàn khi bị chặn) | `get()`, `save()`, `addRun(run, mode)`, `list(mode)`, `today()` | CONFIG | Chrome headless |
| ENGINE | js/engine.js | Luật chơi thuần theo lưu đồ; phát sự kiện; nhận `opts.mode` / `opts.pieceSeed` | `create(opts)` → `update(dt)`, `cmd(name)`, `choosePerk(i)`, `receiveGarbage(n)`, `forceEnd(result)`, `drainEvents()`, `view()` | CONFIG | `node tests/engine.test.js` (53 ca) |
| BOT | js/bot.js | Máy chơi thay người: chấm điểm mọi nước đi tới được, rồi xoay/di chuyển/thả qua `cmd()` | `create(game, level, rnd?)` → `update(dt)`, `plan(board, type)` | CONFIG | `node tests/engine.test.js` (ca 16) |
| ASSETS | js/assets.js | Nạp ảnh, ảnh thiếu thì để renderer vẽ dự phòng | `load(onProgress)`, `img(key)`, `paths` | – | Chrome headless |
| AUDIO | js/audio.js | SFX (≤4 cùng lúc), 1 giọng đọc theo ưu tiên + cooldown, loop | `sfx`, `voice`, `loop`, `stopAll`, `settings` | – | thủ công |
| FX | js/fx.js | Spritesheet 4×2, intro/loop/outro Chrono-Fever, banner, rung màn, chữ nổi | `play`, `sustain`, `banner`, `text`, `shake`, `update`, `draw`, `clear`, `reduced` | Assets, I18N | Chrome headless |
| DIRECTOR | js/director.js | Sự kiện engine → âm thanh + hiệu ứng (theo EVENT_MAP.csv) | `handle(e)`, `frame(view)`, `reset()` | CONFIG, Audio2, FX, I18N | Chrome headless |
| PAD | js/pad.js | Tay cầm cảm ứng: hình vẽ canvas + vùng chạm (chữ thập theo hướng, nút gần nhất) | `hit(x,y)`, `draw(ctx,state)`, `setDown(name,on)` | I18N | Chrome headless (chạm thật) |
| RENDER | js/render.js | Vẽ layer 1080×2400: nền, bảng, gạch, HUD, năng lượng, cận tử, tay cầm, bảng đối thủ | `init(canvas)`, `draw(view, now, opp?)`, `showGhost` | CONFIG, Assets, I18N, FX, PAD | Chrome headless |
| INPUT | js/input.js | Bàn phím (mũi tên/WASD, Space, C/Shift, G, P/Esc, Enter, 1–3) + tay cầm đa chạm (DAS 170 ms / ARR 50 ms) | `init(stage,onCmd)`, `update(dt)`, `reset()` | PAD | Chrome headless (nhấn phím/chạm thật) |
| UI | js/ui.js | Màn DOM: tải, menu, chọn chế độ, cài đặt, tạm dừng, chọn thẻ (kèm lời nguyền), kết quả | `init(stage,handlers)`, `show(name,data)`, `hide()`, `pick(i)`, `confirm()`, `current` | I18N, Assets, Store, Promo | Chrome headless |
| SIDEBAR | js/sidebar.js | Cột bên màn rộng: bảng phím (phím sáng khi bấm) + quảng cáo | `layout(stageLeft, stageW)`, `render()` | I18N, Promo | Chrome headless |
| MAIN | js/main.js | Trạng thái app, vòng lặp, chế độ đang chơi, engine đối thủ + bot (Đấu Với Máy), phím tắt giao diện, co giãn màn, nối module | – | tất cả | Chrome headless |

## Quy tắc phụ thuộc
`MAIN → (UI, SIDEBAR, INPUT, RENDER, DIRECTOR) → (PAD, PROMO, FX, AUDIO, ASSETS, ENGINE, BOT, STORE, I18N) → CONFIG`. Phụ thuộc chỉ đi một chiều. ENGINE không đụng tới DOM.

## Ánh xạ lưu đồ → ENGINE
| Nút lưu đồ | Hàm |
|---|---|
| Init / Spawn (7-bag, 85/15, Fever 100%) | `create`, `takeFromBag`, `spawn` |
| Input / TouchBottom | `cmd`, `update` (trọng lực, lock delay 500 ms) |
| WildCheck → WildAct | `lock` → `wildFill` |
| TopCheck → ShieldCheck → ShieldAct / GameOver | `aboveRedLine`, `topOutRescue`, `gameOver` |
| LineCheck → ResetCombo | `lineCheck` |
| SpecialCheck (Bomb/Laser/Chrono, xếp hàng mọi hiệu ứng + lan truyền) | `lineCheck` (hàng đợi) |
| ClearScore (khựng 60 ms + hoạt cảnh) | `lineCheck` → `finishClear` |
| FeverCheck → PerkCheck → GarbageCheck → SpeedUp → Spawn | `afterClear(stage)` |

## Điểm lệch có chủ đích so với lưu đồ (theo README gói asset)
- Một hàng có nhiều loại gạch đặc biệt thì kích hoạt tất cả, không chọn loại trừ một nhánh.
- Mốc thẻ so sánh `floor(new/15) > floor(old/15)` để không bỏ lỡ mốc khi xóa nhiều hàng.
- Màn chọn thẻ giữ đến khi người chơi bấm KÍCH HOẠT (hoặc Enter), thay vì tự đóng sau 3 s. Mọi đồng hồ gameplay dừng trong lúc chọn.
- Kiểm tra cứu lõi/thua cũng chạy sau khi đẩy hàng rác và khi không sinh được khối mới.
- Mốc các Hồi (90 s / 180 s / 360 s) do người làm đặt, sửa ở `CONFIG.ACTS`.

## Chế độ chơi (CONFIG.MODES)
Mọi chế độ dùng chung ENGINE; khóa thiếu trong `MODES[id]` = luật gốc (Cổ điển). Cổ điển và các ca test cũ không đổi.

| Chế độ | Khóa cấu hình | Thắng / kết thúc | Xếp hạng |
|---|---|---|---|
| classic | – | thua khi chạm vạch đỏ | điểm |
| sprint | `goalLines: 40`, `noPerks`, `noGarbage` | đủ 40 hàng | thời gian (ít là tốt), chỉ ván thắng |
| survival | `startTime` (vào Hồi 3), `garbageRamp` (45→20 s) | thua | thời gian sống |
| dig | `prefillGarbage: 10`, `noPerks`, `noGarbage` | hết hàng rác | thời gian, chỉ ván thắng |
| storm | `feverForever`, `timeLimit: 120000`, `gravity` | hết giờ (`result: 'time'`) | điểm |
| daily | `daily` + `pieceSeed` = ngày (YYYYMMDD) | thua | điểm, chỉ hôm nay |
| trade | `perkEvery: 10`, `curses`, `garbageFromAct: 2` | thua | điểm |
| versus | `versus`, `noSpecials`, `noPerks`, `noGarbage` | máy hoặc người chạm vạch đỏ | điểm |

Lời nguyền (trade): `rush` (rác sớm 10 s), `blind` (khóa điểm rơi), `heavy` (+3 cấp trọng lực), `nohold` (khóa Giữ). Mỗi thẻ trong lượt chọn đi kèm một lời nguyền khác nhau.
Đấu Với Máy: xóa n hàng gửi `ATTACK[n]` hàng rác (2→1, 3→2, 4→4), bù trừ với rác đang chờ; MAIN chuyển sự kiện `ATTACK` giữa hai engine.
