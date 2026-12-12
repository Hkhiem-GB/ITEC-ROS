import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Logo } from '../common/Logo';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  LayoutDashboard,
  Trophy,
  Users,
  Shield,
  Shuffle,
  Swords,
  BarChart3,
  Archive,
  UserCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();

  const navItems: { name: string; path: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { name: t.nav_dashboard, path: '/dashboard', icon: LayoutDashboard },
    { name: t.nav_tournaments, path: '/tournaments', icon: Trophy },
    { name: t.nav_participants, path: '/participants', icon: Users },
    { name: t.nav_teams, path: '/teams', icon: Shield },
    { name: t.nav_randomizer, path: '/randomizer', icon: Shuffle },
    { name: t.nav_matches, path: '/matches', icon: Swords },
    { name: t.nav_standings, path: '/standings', icon: BarChart3 },
    { name: t.nav_archives, path: '/archives', icon: Archive },
    { name: t.nav_profile, path: '/profile', icon: UserCircle },
    { name: t.nav_settings, path: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r border-indigo-200/90 bg-gradient-to-b from-indigo-100/90 via-slate-100/95 to-purple-100/90 backdrop-blur-3xl text-slate-700 transition-all duration-300 z-30 select-none shrink-0 h-screen shadow-[4px_0_30px_rgba(99,102,241,0.12)]',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-18 items-center border-b border-indigo-100/60 transition-all',
          collapsed ? 'justify-center px-2' : 'justify-start px-3.5'
        )}
      >
        <Logo collapsed={collapsed} size={collapsed ? 'md' : 'sidebar'} />
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {!collapsed && (
          <p className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-slate-400">
            {t.nav_operating_system}
          </p>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150',
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-black shadow-md shadow-indigo-500/30'
                  : 'text-slate-700 hover:bg-white/80 hover:text-indigo-800 hover:border-indigo-200/80 border border-transparent',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? item.name : undefined}
            >
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0 transition-colors',
                  isActive
                    ? 'text-white'
                    : 'text-slate-500 group-hover:text-indigo-700'
                )}
              />

              {!collapsed && (
                <span className="flex-1 truncate tracking-tight">{item.name}</span>
              )}

              {!collapsed && item.badge && (
                <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[9px] font-bold text-indigo-700">
                  {item.badge}
                </span>
              )}

              {/* Active indicator bar when collapsed */}
              {collapsed && isActive && (
                <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-full bg-gradient-to-b from-indigo-500 to-purple-600 shadow-sm" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info & Toggle */}
      <div className="p-3 border-t border-indigo-100/60 bg-white/40">
        {!collapsed && (
          <div className="rounded-xl glass-surface border border-indigo-100/80 p-2.5 mb-2 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-800">Local Engine</span>
                <span className="text-[9px] text-slate-500">Offline & Sẵn sàng</span>
              </div>
            </div>
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 py-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 text-xs transition-colors cursor-pointer border border-transparent hover:border-indigo-100"
          title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs font-medium">Thu gọn thanh bên</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
