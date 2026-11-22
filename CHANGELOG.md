# CHANGELOG

## 1.1.0 – 2026-11-22
- **INPUT**: thêm WASD (A/D di chuyển, W xoay, S rơi nhanh), Enter, phím 1–3; không chặn Ctrl/Alt/Cmd + phím (giữ F5, Ctrl+R…).
- **UI**: thêm `pick(i)` / `confirm()` dùng chung cho chuột và phím; hiện số phím trên thẻ bổ trợ (chỉ máy có chuột); thêm thẻ quảng cáo ở menu và màn game over.
- **MAIN**: `uiKey()` — Enter bắt đầu / chơi lại / tiếp tục / kích hoạt thẻ; 1–3 chọn thẻ. `fit()` gọi `Sidebar.layout`.
- **PROMO (mới)**: thẻ quảng cáo EasyPDF song ngữ, có mã QR và link Google Play.
- **SIDEBAR (mới)**: màn rộng (máy tính) hiện bảng phím (phím sáng khi bấm) bên trái, quảng cáo bên phải.
- **I18N**: thêm chữ bảng phím, quảng cáo, gợi ý chọn thẻ (VI/EN).
- **CONFIG**: bỏ `VERSION` trùng lặp; số phiên bản chỉ ở tệp `VERSION`.
- Giới hạn đã biết: bố cục dọc 1080×2400 nên trên màn ngang game hiển thị theo chiều cao cửa sổ; chưa có nhạc nền; chưa có rơi chậm dần (soft drop) bằng cảm ứng.

## 1.0.0 – 2026-11-22
- Bản đầu tiên: CONFIG, I18N, STORE, ENGINE, ASSETS, AUDIO, FX, DIRECTOR, RENDER, INPUT, UI, MAIN.
- Gameplay theo lưu đồ Core Game Loop: gạch đặc biệt (Bomb, Laser, Chrono, Cộng Hưởng), Fever 15 s, thẻ bổ trợ mỗi 15 hàng (Tối Giản, Tham Lam, Bảo Hiểm, Từ Trường), hàng rác mỗi 45 s từ Hồi 3.
- Giao diện song ngữ VI/EN (chữ, banner, logo). Giọng ECHO chỉ có tiếng Anh (theo gói asset).
