# ITECROS — Software Requirements Specification (SRS) v2.0

**Phiên bản:** 2.0.0 (Comprehensive Redesign & Business Separation)  
**Tên sản phẩm:** ITECROS (Esports Team & Tournament Management System)  
**Mã dự án:** `itecros`  
**Nền tảng:** Windows Desktop (Electron + React 19 + TypeScript + Vite + Tailwind CSS v4)  
**Người dùng chính:** Ban tổ chức (BTC) và Quản trị viên (Admin) giải đấu Esports  

---

## 1. Giới thiệu tổng quan & Định hướng sản phẩm

### 1.1. Mục đích
ITECROS là hệ thống phần mềm chuyên nghiệp chạy trên Windows Desktop phục vụ quản lý giải đấu và đội hình Esports nội bộ cho cá nhân, câu lạc bộ và các tổ chức thể thao điện tử học đường. Phần mềm tối ưu hóa toàn diện:
1. Quản lý danh sách ứng viên đăng ký từ Google Forms riêng biệt theo từng giải đấu.
2. Bốc thăm phân chia đội ngẫu nhiên theo vị trí chiến thuật tiêu chuẩn, bảo vệ đội đã khóa.
3. Quản lý đội hình, đổi tên đội, khóa sổ danh sách thi đấu.
4. Tách biệt hoàn toàn nghiệp vụ giữa Free Fire Sinh tồn, Free Fire Tử chiến và Liên Quân Mobile.
5. Quản lý lịch thi đấu và ghi nhận kết quả: Lobby 12 đội (Sinh tồn) và Đối đầu trực diện (Tử chiến / Liên Quân).
6. Bảng xếp hạng chuẩn xác tức thời theo luật thi đấu Esports quốc tế.
7. Đóng gói lưu trữ an toàn (Archive) kèm mã băm SHA-256 sau khi giải kết thúc.

### 1.2. Nguyên tắc UI-First & Phạm vi phiên bản
- **Giai đoạn hiện tại:** Hoàn thiện toàn diện giao diện Frontend (UI/UX) và kiến trúc dữ liệu Client-side.
- **Không tự ý triển khai:** Chưa xây dựng Backend API, chưa kết nối MongoDB, chưa tích hợp Google Sheets API thật. Sử dụng hệ thống Mock Services và LocalStorage mô phỏng trọn vẹn nghiệp vụ.
- **Không có cổng công khai:** Không làm trang đăng nhập cho game thủ. Người chơi đăng ký qua Google Forms do BTC thiết lập.
- **Bảo vệ quyền riêng tư tuyệt đối:** Hệ thống **chỉ sử dụng 2 trường dữ liệu:** `fullName` (Họ và tên) và `position` (Vị trí thi đấu). Tuyệt đối **không lưu trữ hoặc hiển thị** Mã số sinh viên (MSSV) hay Game UID.

---

## 2. Định hướng phong cách thiết kế (Modern Light Desktop Application)

Ứng dụng được thiết kế theo phong cách Modern Desktop Application cao cấp, hiện đại và chỉn chu:
- **Tông màu chủ đạo:** Giao diện sáng (Light Theme). Nền xám ngà siêu nhạt (`#F8FAFC`), Surface thẻ trắng tinh (`#FFFFFF`), viền sắc nét nhẹ nhàng (`#E2E8F0`), đổ bóng có chiều sâu nhẹ nhàng (`shadow-sm`, `shadow-xs`).
- **Typography:** Inter / SF Pro Display, phân cấp rõ ràng, dễ nhìn, thông thoáng, không gây mỏi mắt.
- **Nhận diện tựa game (Accents):**
  - **Free Fire:** Đen, đỏ, đỏ cam nhiệt huyết.
  - **Liên Quân Mobile:** Xanh tím, tím, xanh dương huyền bí.
  - **ITECROS Core:** Đỏ hồng tinh tế, sang trọng.

---

## 3. Tách biệt nghiệp vụ 3 chế độ thi đấu

### 3.1. Free Fire Sinh tồn (`BATTLE_ROYALE`)
- **Thể thức:** Chỉ hỗ trợ **Squad 4 người** (Team 4). Loại bỏ hoàn toàn Solo và Team 2/Duo.
- **Cơ cấu vị trí bắt buộc trong mỗi đội (4 người):**
  1. `RUSHER` (Tiên phong)
  2. `SNIPER` (Xạ thủ)
  3. `SUPPORT` (Hỗ trợ)
  4. `BOMBER` (Bomber)
- **Quy mô trận đấu:** Mỗi trận đấu (Lobby) quy tụ đồng thời **12 đội tuyển** (tối đa 48 người).
- **Giai đoạn thi đấu:** Cố định đúng 3 giai đoạn:
  1. **Vòng bảng (Group Stage):** Các lobby tích lũy điểm.
  2. **Vòng chung kết (Finals):** Tranh cúp vô địch.
  3. **Bảng xếp hạng tổng (Standings).**  
  *(Tuyệt đối không áp dụng thể thức Swiss hay nhánh thắng thua Playoffs cho Sinh tồn).*
- **Bảng điểm xếp hạng chuẩn Free Fire Esports:**
  - **Điểm thứ hạng (Placement Points):**
    - Top 1: 12 điểm (Booyah!)
    - Top 2: 9 điểm
    - Top 3: 8 điểm
    - Top 4: 7 điểm
    - Top 5: 6 điểm
    - Top 6: 5 điểm
    - Top 7: 4 điểm
    - Top 8: 3 điểm
    - Top 9: 2 điểm
    - Top 10: 1 điểm
    - Top 11 – 12: 0 điểm
  - **Điểm hạ gục (Kill Points):** Mỗi kill = **1 điểm**.
  - **Điểm tổng:** `Điểm tổng = Điểm thứ hạng + Điểm kill`.
  - **Cấu trúc bảng xếp hạng:**  
    `| Hạng | Tên đội | Booyah | Điểm hạng | Tổng Kill | Điểm tổng |`
  - **Thứ tự ưu tiên khi bằng điểm:** Điểm tổng $\rightarrow$ Số trận Booyah $\rightarrow$ Tổng Kill $\rightarrow$ Điểm thứ hạng.

### 3.2. Free Fire Tử chiến (`CLASH_SQUAD`)
- **Thể thức:** Chỉ hỗ trợ **Squad 4 người** (Team 4).
- **Hình thức thi đấu:** Đối đầu trực diện giữa 2 đội (Head-to-Head Versus: Team A vs Team B).
- **Quy cách hiệp:** BO1, BO3 hoặc BO5.
- **Giai đoạn hỗ trợ:** Vòng bảng (Group), Thể thức Thụy Sĩ (Swiss), Vòng đấu loại trực tiếp (Playoffs).
- **Bảng xếp hạng:**  
  `| Hạng | Đội tuyển | Trận | Thắng | Hòa | Thua | Hiệu số | Điểm | Phong độ |`  
  *(Thắng = 3 điểm, Hòa = 1 điểm, Thua = 0 điểm).*

### 3.3. Liên Quân Mobile (`STANDARD_5V5`)
- **Thể thức:** Tiêu chuẩn **5v5 MOBA** (Team 5).
- **Cơ cấu vị trí bắt buộc trong mỗi đội (5 người):**
  1. `CAESAR` (Đường Tà thần Caesar)
  2. `JUNGLE` (Đi rừng)
  3. `MID` (Đường giữa / Pháp sư)
  4. `DRAGON` (Đường Rồng / Xạ thủ)
  5. `SUPPORT` (Trợ thủ / Roam)
- **Hình thức thi đấu:** Đối đầu trực diện giữa 2 đội (BO1, BO3, BO5).
- **Giai đoạn hỗ trợ:** Vòng bảng (Group), Thể thức Thụy Sĩ (Swiss), Vòng đấu loại trực tiếp (Playoffs).
- **Bảng xếp hạng:** Theo chuẩn Điểm số, Hiệu số trận thắng và Lịch sử phong độ.

---

## 4. Quản lý giải đấu & Google Forms độc lập

- Mỗi giải đấu sở hữu cấu hình riêng biệt:
  - Tên giải đấu, Mã giải (Code), Game, Chế độ (Mode), Số lượng đội dự kiến, Thời gian bắt đầu/kết thúc, Mô tả, Trạng thái.
  - **Google Forms URL riêng biệt:** Nhập link Google Forms cho từng giải.
  - Trạng thái đồng bộ: `UNCONFIGURED`, `CONFIGURED`, `SYNCING`, `SYNCED`, `FAILED`.
  - Chức năng: Lưu URL, Kiểm tra kết nối URL, Đồng bộ dữ liệu tuyển thủ, Lịch sử đồng bộ gần nhất.

---

## 5. Chuẩn hóa tính năng bốc thăm (Studio Bốc Thăm)

- **Loại bỏ trùng lặp:** Chỉ có duy nhất 1 nút bấm bốc thăm chính trong khu vực điều khiển, không sinh ra nhiều nút gây rối.
- **Bảo vệ đội đã khóa:**
  - BTC có thể Khóa (`Lock`) từng đội tuyển.
  - Khi bốc thăm lại (Re-roll), các đội đã khóa **tuyệt đối không bị giải phóng hay ghi đè**.
  - Trước khi bốc lại nếu có đội chưa khóa, ứng dụng hiển thị hộp thoại xác nhận (`ConfirmDialog`).
- **Cân bằng vai trò:** Bốc thăm độc lập theo từng nhóm vị trí để đảm bảo mỗi đội hình sinh ra luôn đủ 4 người (FF) hoặc 5 người (LQ).
