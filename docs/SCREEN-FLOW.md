# ITECROS — Screen Flow & Navigation Architecture v2.0

Tài liệu này xác định toàn bộ sơ đồ các màn hình, trạng thái, luồng điều hướng (Routing) và chuyển trang trong ứng dụng ITECROS Desktop.

---

## 1. Bản đồ luồng màn hình tổng thể (Application Flow)

```text
+------------------------------------------------------------------+
|                    [MÀN HÌNH ĐĂNG NHẬP]                         |
|      /login (Modern Light Desktop, thẻ đăng nhập nổi bật)        |
+------------------------------------------------------------------+
                                  │
                          (Đăng nhập Admin)
                                  ▼
+------------------------------------------------------------------+
|                      [BỐ CỤC CHÍNH - APP SHELL]                  |
|  - Sidebar: Logo ITECROS, Điều hướng, Theme Accents, Collapse    |
|  - Header: Breadcrumbs, Theme Switcher, Quick Sync, User Profile |
|  - Main Content Area: Dynamic Outlet theo Route                  |
+------------------------------------------------------------------+
        │             │             │             │           │
        ▼             ▼             ▼             ▼           ▼
   /dashboard   /tournaments  /participants   /teams     /matches
        │             │                                       │
        │      /tournaments/:id                               ▼
        ▼             │                                  /standings
    /archives  /tournaments/create                            │
                      │                                       ▼
                 /randomizer                              /settings
```

---

## 2. Chi tiết các luồng nghiệp vụ

### 2.1. Luồng Bảng Điều Khiển (`/dashboard`)
- Thống kê tổng hợp: Số giải đấu đang mở, số tuyển thủ đã đăng ký, số đội tuyển đang hoạt động, số trận đấu đã diễn ra.
- Thao tác nhanh: "Tạo giải đấu mới", "Mở Studio bốc thăm".
- Danh sách giải đấu đang diễn ra kèm huy hiệu nhận diện chế độ (`Sinh tồn`, `Tử chiến`, `Liên Quân 5v5`), trạng thái liên kết Google Forms riêng và nút truy cập trực tiếp.
- Nhật ký thao tác kiểm toán (Audit Log) theo thời gian thực.

### 2.2. Luồng Quản Lý Giải Đấu (`/tournaments`)
- **Danh sách giải đấu (`/tournaments`):**
  - Thẻ tóm tắt theo game: Free Fire, Liên Quân Mobile.
  - Bộ lọc: Tựa game, Chế độ thi đấu (`BATTLE_ROYALE`, `CLASH_SQUAD`, `STANDARD_5V5`), Trạng thái giải.
  - Thao tác trên từng giải: Xem chi tiết, Chỉnh sửa thông tin giải đấu (`Dialog`), Xóa giải đấu (`ConfirmDialog`).
- **Wizard Tạo giải đấu mới (`/tournaments/create` - 5 bước chuẩn hóa):**
  - Bước 1: Chọn Tựa game (Free Fire / Liên Quân Mobile).
  - Bước 2: Chọn Chế độ thi đấu (Sinh tồn Squad 4, Tử chiến Squad 4, hoặc Liên Quân 5v5).
  - Bước 3: Thiết lập thông tin giải (Tên giải, Mã code, Hạn ngạch số đội, Thời gian).
  - Bước 4: Cấu hình liên kết Google Forms (Nhập URL biểu mẫu, kiểm tra tính hợp lệ).
  - Bước 5: Xác nhận cấu hình & Khởi tạo giải đấu.
- **Trang Chi Tiết Giải Đấu (`/tournaments/:id`):**
  - Thanh tiêu đề: Nhận diện game, chế độ, nút Chỉnh sửa giải, nút Xóa giải.
  - Khu vực riêng: **"ĐĂNG KÝ VÀ ĐỒNG BỘ NGƯỜI CHƠI"** (URL Google Forms, trạng thái kết nối, nút Kiểm tra, nút Đồng bộ ngay, mốc thời gian đồng bộ gần nhất).
  - Hệ thống Tab động thông minh:
    - Nếu là **Sinh tồn (`BATTLE_ROYALE`)**:
      - Tab Tuyển thủ (Chỉ Họ tên & Vị trí thi đấu).
      - Tab Đội tuyển (Danh sách Squad 4 người: Rusher, Sniper, Support, Bomber; nút Khóa/Mở đội hình; 1 nút bốc thăm duy nhất).
      - Tab Trận đấu Sinh tồn (Lobby 12 đội, Vòng bảng / Vòng chung kết, nhập kết quả Top 1-12 & Kills).
      - Tab Bảng xếp hạng Sinh tồn (`Hạng | Tên đội | Booyah | Điểm hạng | Tổng Kill | Điểm tổng`).
      - Tab Đóng gói & Lưu trữ (Archive Vault).
    - Nếu là **Tử chiến (`CLASH_SQUAD`)** hoặc **Liên Quân (`STANDARD_5V5`)**:
      - Tab Tuyển thủ.
      - Tab Đội tuyển.
      - Tab Giai đoạn thi đấu (Vòng bảng, Thể thức Thụy Sĩ Swiss, Vòng loại trực tiếp Playoffs).
      - Tab Trận đối đầu (Head-to-Head Versus: Team A vs Team B, BO1/3/5, nhập tỷ số).
      - Tab Bảng xếp hạng Đối đầu (`Hạng | Đội | Trận | Thắng | Hòa | Thua | Hiệu số | Điểm | Phong độ`).
      - Tab Đóng gói & Lưu trữ.

### 2.3. Luồng Quản Lý Tuyển Thủ Toàn Hệ Thống (`/participants`)
- Thống kê: Tổng ứng viên, Đã vào đội, Tự do (chưa vào đội), Hợp lệ (Approved).
- Thanh liên kết Google Forms: Hiển thị nhanh khi lọc theo 1 giải cụ thể.
- Bộ lọc: Lọc theo Giải đấu, Lọc theo Vị trí thi đấu, Tìm kiếm theo Họ tên.
- Thao tác: Thêm tuyển thủ thủ công, Chỉnh sửa thông tin, Xóa tuyển thủ có xác nhận.
- **Quy chuẩn bảo mật:** Bảng dữ liệu chỉ chứa `STT`, `Họ và tên`, `Vị trí thi đấu`, `Đội tuyển`, `Trạng thái duyệt`, `Giải đấu`. Không lưu hay hiển thị MSSV / Game UID.

### 2.4. Luồng Quản Lý Đội Tuyển (`/teams`)
- Bộ lọc theo giải đấu.
- Thống kê: Tổng số đội, Số đội đã khóa sổ.
- **Nút bấm bốc thăm duy nhất:** Mở Studio Bốc Thăm.
- Thẻ Đội tuyển: Hiển thị Seed number (`#1`, `#2`...), Tên đội, Danh sách thành viên kèm huy hiệu vai trò chiến thuật cụ thể, nút Khóa/Mở đội hình, nút Đổi tên đội, nút Xóa đội.

### 2.5. Luồng Studio Bốc Thăm Ngẫu Nhiên (`/randomizer`)
- Chọn giải đấu cần bốc thăm.
- Thẻ phân bổ vị trí tuyển thủ: Phân tích số lượng ứng viên theo từng vị trí (Rusher, Sniper, Support, Bomber hoặc Caesar, Rừng, Mid, Dragon, Support).
- Cảnh báo mất cân bằng vị trí nếu thiếu người ở một vai trò nào đó.
- **Duy nhất 1 nút bấm bốc thăm chính:**
  - Nếu đã có đội chưa khóa, hiển thị hộp thoại xác nhận trước khi Re-roll.
  - Các đội đã khóa (`isLocked: true`) **tuyệt đối không bị ghi đè**.
  - Hiệu ứng animation xáo trộn mượt mà.
- Bản xem trước kết quả bốc thăm và nút "Lưu đội hình vào giải".

### 2.6. Luồng Điều Hành Trận Đấu (`/matches`)
- Tự động nhận diện chế độ thi đấu:
  - Sinh tồn: Danh sách các trận đấu Lobby 12 đội; modal nhập thứ hạng (Top 1–12) và số Kills cho cả 12 đội; tính toán tự động Điểm hạng và Điểm tổng.
  - Đối đầu: Danh sách các trận Team A vs Team B; modal cập nhật tỷ số và hiệp đấu.

### 2.7. Luồng Bảng Xếp Hạng (`/standings`)
- Lọc theo từng giải đấu.
- Bảng điểm Sinh tồn: Cột `Hạng | Tên đội | Booyah | Điểm hạng | Tổng Kill | Điểm tổng`.
- Bảng điểm Đối đầu: Cột `Hạng | Đội tuyển | Trận | Thắng | Hòa | Thua | Hiệu số | Điểm | Phong độ`.
- Nút xuất file CSV bảng điểm và làm mới dữ liệu.

### 2.8. Luồng Lưu Trữ & Cài Đặt (`/archives`, `/settings`)
- `/archives`: Đóng gói giải đấu sau khi hoàn thành, kiểm tra mã băm SHA-256, tải file JSON sao lưu, khôi phục giải đấu về trạng thái hoạt động.
- `/settings`: Đổi màu điểm nhấn nhận diện (ITECROS Core, Free Fire, Liên Quân), kiểm tra thông tin phiên bản nền tảng, khôi phục dữ liệu mẫu ban đầu.
