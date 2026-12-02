# TETRA PULSE – LÕI NĂNG LƯỢNG / ENERGY CORE

Game xếp gạch phong cách Roguelite chạy thẳng trên trình duyệt (HTML + JavaScript thuần, không cần cài đặt, không cần server).
A Roguelite block-stacking game that runs straight in the browser (plain HTML + JavaScript, no install, no server).

| Menu | Chơi / Gameplay |
|---|---|
| ![Menu](docs/screenshots/menu_desktop.jpg) | ![Gameplay](docs/screenshots/gameplay_desktop.jpg) |
| **Chọn thẻ / Perk pick** | **Điện thoại / Mobile (EN)** |
| ![Perk](docs/screenshots/perk_desktop.jpg) | ![Mobile](docs/screenshots/menu_mobile_en.jpg) |
| **Tay cầm / Gamepad** | **Chế độ / Modes** |
| ![Gamepad](docs/screenshots/gamepad_mobile.jpg) | ![Modes](docs/screenshots/modes_mobile.jpg) |
| **Đấu với máy / VS Bot** | |
| ![Versus](docs/screenshots/versus_mobile.jpg) | |

## Chơi / Play

- **Máy tính:** mở `index.html` bằng Chrome hoặc Edge, bấm **CHƠI NGAY** hoặc nhấn **Enter**.
- **GitHub Pages:** vào *Settings → Pages → Deploy from a branch → `main` / `(root)`*, game chạy tại `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
- Trình duyệt chỉ phát âm thanh sau lần bấm/phím đầu tiên.

## Điều khiển / Controls

| Phím / Key | Việc / Action |
|---|---|
| `←` `→` hoặc `A` `D` | Di chuyển / Move |
| `↑` `W` `X` | Xoay / Rotate |
| `Z` | Xoay ngược / Rotate back |
| `↓` hoặc `S` | Rơi nhanh / Soft drop |
| `Space` | Thả nhanh / Hard drop |
| `C` hoặc `Shift` | Giữ khối / Hold |
| `P` hoặc `Esc` | Tạm dừng / Pause |
| `Enter` | Bắt đầu, chơi lại, tiếp tục, kích hoạt thẻ / Start, retry, resume, activate perk |
| `1` `2` `3` | Chọn thẻ bổ trợ / Pick a perk |
| `G` | Bật/tắt dự đoán điểm rơi (mặc định tắt) / Toggle landing preview (off by default) |

Trên điện thoại dùng **tay cầm** dưới màn hình: chữ thập (← → di chuyển, ↓ rơi nhanh, ↑ thả nhanh), **XOAY**, **GIỮ**, nút **ĐIỂM RƠI** ở giữa, và nút **II** để tạm dừng; xoay ngược dùng phím `Z` trên bàn phím. Cài đặt có cỡ nút (Vừa/Lớn/Rất lớn, mặc định Lớn), tay cầm trái/phải và rung khi bấm. On phones use the on-screen **gamepad**: D-pad (← → move, ↓ soft drop, ↑ hard drop), **ROTATE**, **HOLD**, the **GHOST** toggle in the middle, and **II** to pause; reverse rotation is the `Z` key. Settings offer button size (Medium/Large/X-Large, default Large), left/right handedness and haptics.
Màn hình rộng (máy tính) hiển thị bảng phím bên trái; phím sáng lên khi bạn bấm.

## Chế độ chơi / Game modes

Bấm **CHẾ ĐỘ KHÁC** ở menu / press **MORE MODES** on the menu. Bảng xếp hạng riêng từng chế độ / each mode has its own leaderboard.

| Chế độ / Mode | Mô tả / Description |
|---|---|
| **Cổ điển / Classic** | Luật gốc / original rules |
| **Nước Rút / Sprint** | Xóa 40 hàng nhanh nhất / clear 40 lines fastest |
| **Sinh Tồn / Survival** | Vào thẳng Hồi 3, rác dồn dập (45→20 s) / straight into Act 3, garbage cycle shrinks |
| **Dọn Rác / Dig** | Xóa 10 hàng rác có sẵn / clear 10 pre-filled garbage rows |
| **Bão Năng Lượng / Energy Storm** | Fever luôn bật, 2 phút / Fever always on, 2 minutes |
| **Thử Thách Hàng Ngày / Daily** | Cùng chuỗi gạch cho mọi người trong ngày / same piece sequence for everyone today |
| **Đánh Đổi / Trade-off** | Thẻ mỗi 10 hàng, mỗi thẻ kèm lời nguyền / a perk every 10 lines, each with a curse |
| **Đấu Với Máy / VS Bot** | Gửi rác sang máy (Dễ/Thường/Khó) / send garbage to a bot (Easy/Normal/Hard) |

## Cơ chế / Mechanics

- Bảng 10×20, túi ngẫu nhiên 7-bag. 85% gạch thường, 15% gạch đặc biệt.
- Gạch đặc biệt / Special cells: **Bomb** (nổ 3×3), **Laser** (xóa cả cột), **Chrono** (ngưng rơi 8 giây), **Cộng Hưởng / Wild** (tự lấp một ô trống bên dưới).
- Thanh năng lượng đầy → **Fever** 15 giây: điểm ×2, mọi gạch rơi đều là gạch đặc biệt.
- Cứ mỗi 15 hàng chọn 1 trong 4 thẻ bổ trợ: Kỹ Sư Tối Giản, Kẻ Tham Lam, Bảo Hiểm Sinh Mệnh, Từ Trường.
- Từ Hồi 3, cứ 45 giây một hàng rác (có 1 lỗ) đẩy lên từ đáy.
- Giao diện và giọng đọc: tiếng Việt / English (giọng đọc chỉ có tiếng Anh). UI and text: Vietnamese / English (voice lines are English only).

## Cấu trúc / Structure

```
index.html          điểm vào / entry point
js/                 14 module, mỗi tệp một trách nhiệm (xem MODULES.md)
assets/             ảnh, spritesheet, âm thanh / images, spritesheets, audio
tests/engine.test.js  kiểm thử luật chơi / game-rule tests
docs/screenshots/   ảnh minh họa README
MODULES.md  CHANGELOG.md  VERSION
```

Kiểm thử luật chơi / Run rule tests (Node.js):

```bash
node tests/engine.test.js
```

## Giới thiệu EasyPDF

Cùng tác giả / by the same author: **EasyPDF: Docs, CAD & 3D Viewer** — sửa PDF và file Office, mở bản vẽ DWG/DXF và mô hình 3D IFC, có công cụ đo, chạy offline.

<a href="https://play.google.com/store/apps/details?id=com.PDF.easypdf"><img src="assets/promo/easypdf_qr.jpg" width="160" alt="QR EasyPDF"></a>

[Tải trên Google Play / Get it on Google Play](https://play.google.com/store/apps/details?id=com.PDF.easypdf)
