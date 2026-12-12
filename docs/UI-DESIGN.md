# ITECROS — UI/UX Design System Specification v2.0

**Phong cách chủ đạo:** Modern Light Desktop Application — Giao diện sáng, cao cấp, thoáng đãng, chỉn chu và đậm chất công nghệ điều hành Esports chuyên nghiệp.  
**Mục tiêu:** Thoát khỏi lối mòn của các template tối (Dark-only) đơn điệu và mỏi mắt; mang lại trải nghiệm điều hành mượt mà, phân cấp thông tin rõ nét, sắc sảo cho Ban tổ chức giải đấu.

---

## 1. Triết lý thiết kế (Design Philosophy)

1. **Light-first & High Clarity:**  
   Sử dụng nền xám ngà siêu nhạt (`#F8FAFC`) kết hợp cùng các thẻ Surface màu trắng tinh khôi (`#FFFFFF`) và đường viền xám mảnh (`#E2E8F0`). Tạo độ sâu bằng các lớp đổ bóng đa tầng mềm mại (`shadow-xs`, `shadow-sm`), tránh chói mắt và cho phép làm việc bền bỉ trong nhiều giờ.
2. **Khoảng thở & Bố cục tự nhiên (Breathing Room):**  
   Bố cục thoáng, khoảng cách giữa các khối nội dung rộng rãi, hạn chế các card vụn vặt gây phân mảnh thông tin. Phân cấp rõ ràng giữa tiêu đề chính, chỉ số và dữ liệu phụ.
3. **Accent Energy tinh tế:**  
   Không lạm dụng gradient rực rỡ khắp màn hình hay hiệu ứng phát sáng chói lọi. Gradient và màu điểm nhấn được áp dụng chính xác ở:
   - Nút hành động chính (Primary CTA)
   - Thanh phân cách trạng thái (Top accent line)
   - Huy hiệu vị trí thi đấu (Tactical Role Badges)
   - Bảng xếp hạng Top 1, 2, 3 và danh hiệu Booyah!
4. **Nhận diện tựa game đồng nhất trong cùng Design System:**  
   - **ITECROS Core:** Tông trắng sáng kết hợp đỏ ITECROS thanh lịch (`#E11D48`).
   - **Free Fire Theme:** Tông sáng kết hợp đỏ lửa (`#EF4444`) và cam rực (`#F97316`).
   - **Liên Quân Mobile Theme:** Tông sáng kết hợp tím huyền thoại (`#8B5CF6`) và xanh dương (`#3B82F6`).

---

## 2. Hệ màu chuẩn (Color System)

### 2.1. Nền tảng (Neutrals & Surfaces)
- **Background Root:** `#F8FAFC` (Slate 50 — Nền xám ngà rất nhẹ)
- **Surface Elevation 1 (Sidebar / Header / Panels):** `#FFFFFF` (Pure White với border mảnh `#E2E8F0`)
- **Surface Elevation 2 (Cards / Modals / Table Rows):** `#FFFFFF` (Kèm viền `border-slate-200` và `shadow-sm`)
- **Interactive Hover:** `#F1F5F9` (Slate 100)
- **Borders & Dividers:**
  - Subdued: `#F1F5F9` (Slate 100)
  - Default: `#E2E8F0` (Slate 200)
  - Focused: `var(--accent-primary)`
- **Typography:**
  - Headings & Primary: `#0F172A` (Slate 900 — Tương phản cao, sắc nét)
  - Body & Secondary: `#475569` (Slate 600)
  - Muted & Footers: `#94A3B8` (Slate 400)

### 2.2. Nhận diện theo Game (Game Palettes)

```text
+-----------------------+-----------------------+-----------------------+
| ITECROS CORE          | FREE FIRE THEME       | LIÊN QUÂN THEME       |
+-----------------------+-----------------------+-----------------------+
| Primary Accent:       | Primary Accent:       | Primary Accent:       |
| #E11D48 (Rose Red)    | #EF4444 (Crimson Red) | #8B5CF6 (Abyssal V.)  |
| Secondary Accent:     | Secondary Accent:     | Secondary Accent:     |
| #F43F5E (Bright Rose) | #F97316 (Flame Orange)| #3B82F6 (Blue Legend) |
| Subtle Background:    | Subtle Background:    | Subtle Background:    |
| #FFF1F2 (Rose 50)     | #FFF7ED (Orange 50)   | #F5F3FF (Purple 50)   |
+-----------------------+-----------------------+-----------------------+
```

### 2.3. Trạng thái ngữ nghĩa (Semantic Badges & Alerts)
- **Success / Approved / Hoàn thành:** Nền `#ECFDF5`, Chữ `#065F46`, Viền `#A7F3D0` (Emerald)
- **Warning / Đang đấu / Chờ duyệt:** Nền `#FFFBEB`, Chữ `#92400E`, Viền `#FDE68A` (Amber)
- **Danger / Thất bại / Xóa:** Nền `#FEF2F2`, Chữ `#991B1B`, Viền `#FECACA` (Rose)
- **Info / Đã lên lịch:** Nền `#EFF6FF`, Chữ `#1E40AF`, Viền `#BFDBFE` (Blue)

---

## 3. Thư viện thành phần chuẩn hóa (Reusable Component Library)

- **Button:**
  - `primary`: Nền gradient điểm nhấn, chữ trắng, shadow nhẹ.
  - `secondary`: Nền xám nhạt `#F1F5F9`, hover `#E2E8F0`.
  - `outline`: Nền trắng, viền `#E2E8F0`, hover `#F8FAFC`.
  - `danger`: Nền đỏ hồng `#E11D48`, chữ trắng.
- **Card:** Nền trắng `#FFFFFF`, bo góc `rounded-2xl`, viền `border-slate-200`, đổ bóng `shadow-xs`.
- **Dialog & ConfirmDialog:** Backdrop mờ nhẹ (`bg-slate-900/40 backdrop-blur-xs`), panel trắng sắc nét, header và footer ngăn cách tinh tế.
- **EmptyState:** Viền đứt nét `border-dashed border-slate-200`, icon xám trang nhã và nút bấm hành động trực tiếp.
- **StatCard:** Thẻ thống kê với dải màu accent trên cùng, con số lớn `text-2xl font-black`, biểu tượng trực quan.
