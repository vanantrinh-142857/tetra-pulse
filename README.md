# TETRA PULSE – LÕI NĂNG LƯỢNG / ENERGY CORE

Game xếp gạch phong cách Roguelite chạy thẳng trên trình duyệt (HTML + JavaScript thuần, không cần cài đặt, không cần server).
A Roguelite block-stacking game that runs straight in the browser (plain HTML + JavaScript, no install, no server).

| Menu | Chơi / Gameplay |
|---|---|
| ![Menu](docs/screenshots/menu_desktop.jpg) | ![Gameplay](docs/screenshots/gameplay_desktop.jpg) |
| **Chọn thẻ / Perk pick** | **Điện thoại / Mobile (EN)** |
| ![Perk](docs/screenshots/perk_desktop.jpg) | ![Mobile](docs/screenshots/menu_mobile_en.jpg) |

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

Trên điện thoại dùng 5 nút dưới màn hình và nút **II** để tạm dừng. On phones use the 5 on-screen buttons and **II** to pause.
Màn hình rộng (máy tính) hiển thị bảng phím bên trái; phím sáng lên khi bạn bấm.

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
js/                 12 module, mỗi tệp một trách nhiệm (xem MODULES.md)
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
