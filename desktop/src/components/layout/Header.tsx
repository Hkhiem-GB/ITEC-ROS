import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { useLanguage } from '@/contexts/LanguageContext';
import { DropdownPortal } from '@/components/ui/select/DropdownPortal';
import {
  Bell,
  RefreshCw,
  ChevronRight,
  ShieldCheck,
  User,
  LogOut,
  Settings as SettingsIcon,
} from 'lucide-react';
import { toast } from 'sonner';

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Bảng Điều Khiển Tổng Quan',
    subtitle: 'Theo dõi chỉ số và trạng thái các giải đấu đang diễn ra',
  },
  '/tournaments': {
    title: 'Quản Lý Giải Đấu',
    subtitle: 'Tạo mới, chỉnh sửa cấu hình và điều hành giải đấu',
  },
  '/participants': {
    title: 'Quản Lý Tuyển Thủ',
    subtitle: 'Quản lý người đăng ký và phân loại vị trí chiến thuật',
  },
  '/teams': {
    title: 'Quản Lý Đội Tuyển',
    subtitle: 'Danh sách đội hình, phân bổ thành viên và khóa sổ thi đấu',
  },
  '/randomizer': {
    title: 'Bốc Thăm & Chia Đội Ngẫu Nhiên',
    subtitle: 'Thuật toán chia đội cân bằng theo từng vị trí chiến thuật',
  },
  '/matches': {
    title: 'Lịch Thi Đấu & Tỷ Số',
    subtitle: 'Cập nhật diễn biến trận đấu và điều hành các bảng đấu',
  },
  '/standings': {
    title: 'Bảng Xếp Hạng',
    subtitle: 'Tổng hợp điểm số và xếp hạng vòng bảng tự động',
  },
  '/archives': {
    title: 'Kho Lưu Trữ Giải Đấu',
    subtitle: 'Đóng gói dữ liệu an toàn và khôi phục giải đấu đã hoàn thành',
  },
  '/profile': {
    title: 'Trang Cá Nhân & Tài Khoản',
    subtitle: 'Thông tin ban tổ chức, chức danh và phân quyền điều hành',
  },
  '/settings': {
    title: 'Cài Đặt Hệ Thống',
    subtitle: 'Tùy chỉnh giao diện, quy tắc tính điểm và thiết bị',
  },
};

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  let currentMeta = ROUTE_TITLES[location.pathname];
  if (!currentMeta) {
    if (location.pathname.startsWith('/tournaments/')) {
      currentMeta = {
        title: 'Chi Tiết Giải Đấu',
        subtitle: 'Quản lý chuyên sâu các giai đoạn, đội hình và lịch thi đấu',
      };
    } else {
      currentMeta = {
        title: 'ITECROS Esports',
        subtitle: 'Esports Team & Tournament Management System',
      };
    }
  }

  const handleGlobalSyncNotification = () => {
    toast.info('Vui lòng truy cập từng giải đấu để quản lý và đồng bộ Google Forms tương ứng.');
  };

  return (
    <header className="h-16 border-b border-indigo-200/90 bg-gradient-to-r from-indigo-100/90 via-purple-50/80 to-cyan-100/90 backdrop-blur-2xl px-6 flex items-center justify-between shrink-0 z-20 shadow-[0_4px_24px_rgba(99,102,241,0.08)]">
      {/* Left: Breadcrumbs & Page title */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <Logo variant="icon" size="sm" imgClassName="w-3.5 h-3.5" />
          <span className="font-bold text-slate-800">ITECROS</span>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="text-slate-700 font-medium">{currentMeta.title}</span>
        </div>
        <h1 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
          {currentMeta.title}
        </h1>
      </div>

      {/* Right: Actions, System Status & Admin Profile */}
      <div className="flex items-center gap-3">
        {/* Live System Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-100/90 to-teal-100/80 border border-emerald-300/80 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
          <span className="text-[11px] font-bold text-emerald-900">
            {t.header_system_online}
          </span>
        </div>

        {/* Google Forms notification button */}
        <button
          onClick={handleGlobalSyncNotification}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-white/90 text-xs font-semibold text-slate-700 hover:bg-white hover:text-indigo-600 hover:border-indigo-400 transition-all shadow-xs cursor-pointer"
          title="Liên kết Google Forms theo giải đấu"
        >
          <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden md:inline">Google Forms</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => toast.info('Hệ thống hoạt động ổn định. Không có cảnh báo mới.')}
          className="relative p-2 rounded-xl text-slate-600 hover:bg-white hover:text-slate-900 transition-all cursor-pointer border border-transparent hover:border-indigo-200 shadow-xs"
          title="Thông báo"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
        </button>

        {/* Admin Profile Dropdown Trigger */}
        <div className="relative">
          <button
            ref={profileButtonRef}
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 pl-3 border-l border-indigo-200/80 hover:opacity-90 transition-all cursor-pointer focus:outline-none"
            title="Tài khoản cá nhân"
          >
            <div className="w-12 h-12 rounded-3xl bg-gradient-to-tr from-amber-300 via-rose-400 to-indigo-300 p-1 shadow-xl ring-4 ring-white/30">
              <div className="w-full h-full rounded-[22px] bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-white font-black text-xm">
                QTV
              </div>
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                Quản Trị Viên
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" /> Trưởng BTC
              </span>
            </div>
          </button>

          {/* User Popover Menu Rendered via DropdownPortal */}
          <DropdownPortal
            isOpen={profileDropdownOpen}
            onClose={() => setProfileDropdownOpen(false)}
            triggerRef={profileButtonRef}
            matchTriggerWidth={false}
            minWidth={224}
            align="right"
            className="p-0"
          >
            <div className="px-4 py-2.5 border-b border-indigo-100 bg-indigo-50/20 shrink-0">
              <p className="text-xs font-black text-slate-900">Quản Trị Viên</p>
              <p className="text-[11px] text-indigo-600 font-medium">Trưởng Ban Tổ Chức</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">admin@itecros.esports.vn</p>
            </div>

            <div className="py-1">
              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  navigate('/profile');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer text-left"
              >
                <User className="w-4 h-4 text-indigo-600" />
                Trang cá nhân & Tài khoản
              </button>

              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer text-left"
              >
                <SettingsIcon className="w-4 h-4 text-purple-600" />
                Cài đặt hệ thống
              </button>
            </div>

            <div className="pt-1 border-t border-indigo-100">
              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  toast.info('Đã đăng xuất khỏi phiên làm việc.');
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            </div>
          </DropdownPortal>
        </div>
      </div>
    </header>
  );
}
