# CHANGELOG

## 1.2.1 – 2026-12-02
- **PAD**: nút bấm to hơn cho điện thoại. Ba cỡ trong Cài đặt: Vừa (như cũ), **Lớn (mặc định)** — sân chơi thu 90%, XOAY ~78 px, GIỮ ~49 px, cánh chữ thập ~46 px ở màn 400 px; Rất lớn — sân chơi 84%. Vùng chạm rộng hơn hình vẽ; nút lớn không bị nút nhỏ lấn vùng.
- Bỏ nút NGƯỢC trên cảm ứng (phím `Z` vẫn dùng được). Thêm chế độ tay trái (đảo chữ thập và nút), rung khi bấm (Android).
- **RENDER/INPUT**: sân chơi thu theo `Pad.cs`; nút II được mở rộng vùng bấm và bám theo tỉ lệ. Cài đặt mới: `padSize`, `hand`, `vibrate`.

## 1.2.0 – 2026-12-02
- **PAD (mới)**: tay cầm cảm ứng vẽ trên canvas — chữ thập (← → di chuyển, ↓ rơi nhanh, ↑ thả nhanh), nút XOAY, NGƯỢC, GIỮ và nút ĐIỂM RƠI. Vùng chạm lớn hơn hình vẽ: chữ thập nhận theo hướng (kéo ngón sang hướng khác được), nút bên phải nhận theo nút gần nhất. Bỏ ảnh nền nút cũ (`70_controls`).
- **INPUT**: đa chạm (giữ ← và bấm Xoay cùng lúc); thêm phím `G` bật/tắt điểm rơi.
- **Điểm rơi (ghost)**: mặc định TẮT; bật ở nút giữa tay cầm, phím `G` hoặc Cài đặt; lưu lại. Người dùng cũ cũng về mặc định tắt.
- **Chế độ chơi (mới)**: Nước Rút, Sinh Tồn, Dọn Rác, Bão Năng Lượng, Thử Thách Hàng Ngày, Đánh Đổi (lời nguyền), Đấu Với Máy. Cổ điển giữ nguyên luật. Menu có nút CHẾ ĐỘ KHÁC.
- **ENGINE**: tham số `mode` (đọc `CONFIG.MODES`), `pieceSeed` (chuỗi gạch riêng cho Hàng Ngày), `receiveGarbage(n)`, `forceEnd(result)`; view thêm `modeId`, `result`, `goalLines`, `timeLeft`, `garbageLeft`, `curses`, `incoming`, `piece.rot/x/y`. `view().time` là thời gian đã chơi (không tính phần vào thẳng Hồi 3 của Sinh Tồn).
- **BOT (mới)**: máy chơi cho Đấu Với Máy, 3 mức Dễ/Thường/Khó; chỉ đi những nước tới được.
- **STORE**: bảng xếp hạng riêng từng chế độ (`boards`), Hàng Ngày chỉ hiện hôm nay; dữ liệu Cổ điển cũ giữ nguyên.
- **UI / RENDER / DIRECTOR / I18N**: màn chọn chế độ, thẻ bổ trợ hiện lời nguyền, màn kết quả theo chế độ, bảng đối thủ thu nhỏ + thanh rác sắp dâng, HUD theo chế độ, banner kết thúc tốt; thêm chữ VI/EN.
- **Kiểm thử**: thêm 31 ca (chế độ, bot) — tổng 53.
- Giới hạn đã biết: Đấu Với Máy không có ô đặc biệt/Fever (máy không đoán được hiệu ứng nổ/laser); bảng đối thủ thu nhỏ che một góc các hàng trên cùng; Hàng Ngày: ô đặc biệt có thể lệch nhẹ sau khi vào Fever (chuỗi loại gạch thì giống nhau).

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
