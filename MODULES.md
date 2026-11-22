# TETRA PULSE – Bản đồ module

Phiên bản: xem tệp `VERSION` (nơi duy nhất). Mở `index.html` là chạy, không cần server.

| Module | Tệp | Trách nhiệm | API công khai | Phụ thuộc | Kiểm thử |
|---|---|---|---|---|---|
| CONFIG | js/config.js | Hằng số: lưới, tỉ lệ, thời gian, điểm, hình khối (khớp tetrominoes.json) | `CONFIG.*` | – | tests/engine.test.js |
| I18N | js/i18n.js | Toàn bộ chữ VI/EN (game, bảng phím, quảng cáo) | `t(key,vars)`, `set(lang)`, `onChange(fn)`, `lang` | – | thủ công (menu ⇄ EN/VI) |
| PROMO | js/promo.js | Thẻ quảng cáo EasyPDF (QR + link Google Play) | `html(variant)`, `URL` | I18N | Chrome headless |
| STORE | js/store.js | Điểm cao, top 5, cài đặt (localStorage, an toàn khi bị chặn) | `get()`, `save()`, `addRun(run)` | CONFIG | thủ công |
| ENGINE | js/engine.js | Luật chơi thuần theo lưu đồ; phát sự kiện | `create(opts)` → `update(dt)`, `cmd(name)`, `choosePerk(i)`, `drainEvents()`, `view()` | CONFIG | `node tests/engine.test.js` (22 ca) |
| ASSETS | js/assets.js | Nạp ảnh, ảnh thiếu thì để renderer vẽ dự phòng | `load(onProgress)`, `img(key)`, `paths` | – | Chrome headless |
| AUDIO | js/audio.js | SFX (≤4 cùng lúc), 1 giọng đọc theo ưu tiên + cooldown, loop | `sfx`, `voice`, `loop`, `stopAll`, `settings` | – | thủ công |
| FX | js/fx.js | Spritesheet 4×2, intro/loop/outro Chrono-Fever, banner, rung màn, chữ nổi | `play`, `sustain`, `banner`, `text`, `shake`, `update`, `draw`, `clear`, `reduced` | Assets, I18N | Chrome headless |
| DIRECTOR | js/director.js | Sự kiện engine → âm thanh + hiệu ứng (theo EVENT_MAP.csv) | `handle(e)`, `frame(view)`, `reset()` | CONFIG, Audio2, FX, I18N | Chrome headless |
| RENDER | js/render.js | Vẽ layer 1080×2400: nền, bảng, gạch, HUD, năng lượng, cận tử | `init(canvas)`, `draw(view, now)` | CONFIG, Assets, I18N, FX | Chrome headless |
| INPUT | js/input.js | Bàn phím (mũi tên/WASD, Space, C/Shift, P/Esc, Enter, 1–3) + nút cảm ứng (DAS 170 ms / ARR 50 ms) | `init(stage,onCmd)`, `update(dt)`, `reset()` | – | Chrome headless (nhấn phím thật) |
| UI | js/ui.js | Màn DOM: tải, menu, cài đặt, tạm dừng, chọn thẻ, game over | `init(stage,handlers)`, `show(name,data)`, `hide()`, `pick(i)`, `confirm()`, `current` | I18N, Assets, Store, Promo | Chrome headless |
| SIDEBAR | js/sidebar.js | Cột bên màn rộng: bảng phím (phím sáng khi bấm) + quảng cáo | `layout(stageLeft, stageW)`, `render()` | I18N, Promo | Chrome headless |
| MAIN | js/main.js | Trạng thái app, vòng lặp, phím tắt giao diện, co giãn màn, nối module | – | tất cả | Chrome headless |

## Quy tắc phụ thuộc
`MAIN → (UI, SIDEBAR, INPUT, RENDER, DIRECTOR) → (PROMO, FX, AUDIO, ASSETS, ENGINE, STORE, I18N) → CONFIG`. Phụ thuộc chỉ đi một chiều. ENGINE không đụng tới DOM.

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
