# ITECROS — Esports Team & Tournament Management System

Hệ thống quản lý đội hình và tổ chức giải đấu Esports chuyên nghiệp dành cho Windows Desktop.  
Dự án được thiết kế chuyên biệt cho Ban tổ chức giải đấu, tối ưu hóa công tác tiếp nhận đăng ký, bốc thăm chia đội ngẫu nhiên theo vị trí thi đấu, điều hành vòng bảng/Swiss/Playoffs, và tổng hợp bảng xếp hạng.

---

## 🎮 Tựa game hỗ trợ hiện tại
- **Garena Free Fire:** Hỗ trợ Solo, Duo (Team 2), Squad (Team 4). Phân bổ nghiêm ngặt 4 vị trí: `RUSHER`, `SNIPER`, `SUPPORT`, `BOMBER`.
- **Liên Quân Mobile (Arena of Valor):** Chuẩn 5v5 với 5 vị trí chiến thuật: `CAESAR`, `JUNGLE`, `MID`, `DRAGON`, `SUPPORT`.

---

## 🔒 Quy định bảo mật dữ liệu Google Forms
- ITECROS **CHỈ** tiếp nhận và xử lý 2 trường: **Họ tên** và **Vị trí thi đấu**.
- Tuyệt đối không lưu trữ hoặc hiển thị **Mã sinh viên** và **UID game**.

---

## 🛠️ Công nghệ sử dụng
- **Desktop Runtime:** Electron (với `contextIsolation: true`, `nodeIntegration: false`)
- **Frontend Core:** React 19, TypeScript, Vite 8
- **Styling & Design System:** Tailwind CSS v4, Lucide React Icons
- **Animation & Transitions:** Motion / Framer Motion
- **Data Visualization & Charts:** Recharts
- **Toast Notifications:** Sonner
- **Package Manager:** pnpm

---

## 📂 Cấu trúc thư mục

```text
itecros/
├── desktop/                    # Ứng dụng Electron + React Frontend
│   ├── electron/               # Electron Main & Preload scripts
│   ├── src/                    # Mã nguồn React UI
│   │   ├── assets/             # Hình ảnh, logo, biểu tượng
│   │   ├── components/         # UI Primitives, Layouts & Common widgets
│   │   ├── constants/          # Games, Roles, Formats, Theme configs
│   │   ├── features/           # Modules nghiệp vụ (Tournaments, Randomizer, v.v.)
│   │   ├── hooks/              # Custom hooks & Theme hooks
│   │   ├── layouts/            # AppShell, Sidebar, Header
│   │   ├── mocks/              # Mock Data Store (Khởi tạo sẵn dữ liệu mẫu)
│   │   ├── pages/              # Các trang chính theo route
│   │   ├── routes/             # Cấu hình React Router
│   │   ├── services/           # Mock Service Layer (Cách ly UI với Data)
│   │   ├── styles/             # Tailwind CSS tokens & Themes
│   │   └── types/              # TypeScript Interfaces & Models
│   └── package.json
├── docs/                       # Tài liệu kỹ thuật chi tiết
│   ├── SRS.md                  # Bản đặc tả yêu cầu phần mềm
│   ├── UI-DESIGN.md            # Bản thiết kế Design System & Theme
│   ├── DATA-SCHEMA.md          # Đặc tả Interface & Cấu trúc dữ liệu
│   └── SCREEN-FLOW.md          # Sơ đồ luồng màn hình & Routing
└── README.md
```

---

## 🚀 Hướng dẫn cài đặt & Khởi chạy

### 1. Yêu cầu môi trường
- Node.js >= 20 (Đã kiểm tra tương thích Node 24)
- pnpm >= 9

### 2. Cài đặt dependencies
```bash
cd desktop
pnpm install
```

### 3. Chạy giao diện phát triển (Vite Dev Server)
```bash
cd desktop
pnpm dev
```

### 4. Chạy ứng dụng Desktop (Electron)
```bash
cd desktop
pnpm electron:dev
```
