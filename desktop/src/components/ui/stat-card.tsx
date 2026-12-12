import React from 'react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title?: string;
  label?: string;
  value: string | number;
  subtitle?: string;
  description?: string;
  icon: React.ReactNode | React.ComponentType<{ className?: string }>;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  colorScheme?: 'indigo' | 'cyan' | 'purple' | 'pink' | 'coral' | 'emerald';
  accentColor?: string;
  className?: string;
}

export function StatCard({
  title,
  label,
  value,
  subtitle,
  description,
  icon: IconProp,
  trend,
  colorScheme = 'indigo',
  accentColor,
  className,
}: StatCardProps) {
  const displayTitle = title || label || '';
  const displayDesc = subtitle || description;

  const colorStyles = {
    indigo: {
      card: 'bg-gradient-to-br from-indigo-100/95 via-purple-50/90 to-indigo-50/80 border-indigo-200/90 shadow-[0_8px_30px_rgba(99,102,241,0.18)] hover:border-indigo-400 hover:shadow-[0_12px_36px_rgba(99,102,241,0.28)]',
      bar: 'from-indigo-500 via-purple-500 to-pink-500',
      mist: 'radial-gradient(circle, rgba(99, 102, 241, 0.45) 0%, rgba(139, 92, 246, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30 ring-2 ring-indigo-200/80 group-hover:scale-110',
    },
    cyan: {
      card: 'bg-gradient-to-br from-cyan-100/95 via-sky-50/90 to-blue-50/80 border-cyan-200/90 shadow-[0_8px_30px_rgba(6,182,212,0.18)] hover:border-cyan-400 hover:shadow-[0_12px_36px_rgba(6,182,212,0.28)]',
      bar: 'from-cyan-400 via-teal-500 to-blue-500',
      mist: 'radial-gradient(circle, rgba(6, 182, 212, 0.45) 0%, rgba(59, 130, 246, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-cyan-600 text-white shadow-md shadow-cyan-500/30 ring-2 ring-cyan-200/80 group-hover:scale-110',
    },
    purple: {
      card: 'bg-gradient-to-br from-purple-100/95 via-fuchsia-50/90 to-indigo-50/80 border-purple-200/90 shadow-[0_8px_30px_rgba(139,92,246,0.18)] hover:border-purple-400 hover:shadow-[0_12px_36px_rgba(139,92,246,0.28)]',
      bar: 'from-purple-500 via-fuchsia-500 to-indigo-500',
      mist: 'radial-gradient(circle, rgba(139, 92, 246, 0.45) 0%, rgba(217, 70, 239, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-purple-600 text-white shadow-md shadow-purple-500/30 ring-2 ring-purple-200/80 group-hover:scale-110',
    },
    pink: {
      card: 'bg-gradient-to-br from-rose-100/95 via-pink-50/90 to-orange-50/80 border-rose-200/90 shadow-[0_8px_30px_rgba(244,63,94,0.18)] hover:border-rose-400 hover:shadow-[0_12px_36px_rgba(244,63,94,0.28)]',
      bar: 'from-rose-500 via-pink-500 to-amber-400',
      mist: 'radial-gradient(circle, rgba(244, 63, 94, 0.45) 0%, rgba(251, 113, 133, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-rose-600 text-white shadow-md shadow-rose-500/30 ring-2 ring-rose-200/80 group-hover:scale-110',
    },
    coral: {
      card: 'bg-gradient-to-br from-amber-100/95 via-orange-50/90 to-rose-50/80 border-orange-200/90 shadow-[0_8px_30px_rgba(249,115,22,0.18)] hover:border-orange-400 hover:shadow-[0_12px_36px_rgba(249,115,22,0.28)]',
      bar: 'from-orange-500 via-amber-500 to-rose-400',
      mist: 'radial-gradient(circle, rgba(249, 115, 22, 0.45) 0%, rgba(251, 146, 60, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-amber-600 text-white shadow-md shadow-amber-500/30 ring-2 ring-amber-200/80 group-hover:scale-110',
    },
    emerald: {
      card: 'bg-gradient-to-br from-emerald-100/95 via-teal-50/90 to-cyan-50/80 border-emerald-200/90 shadow-[0_8px_30px_rgba(16,185,129,0.18)] hover:border-emerald-400 hover:shadow-[0_12px_36px_rgba(16,185,129,0.28)]',
      bar: 'from-emerald-500 via-teal-500 to-cyan-400',
      mist: 'radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(20, 184, 166, 0.25) 50%, transparent 70%)',
      iconBox: 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30 ring-2 ring-emerald-200/80 group-hover:scale-110',
    },
  };

  const scheme = colorStyles[colorScheme] || colorStyles.indigo;

  const renderIcon = () => {
    if (!IconProp) return null;
    if (React.isValidElement(IconProp)) return IconProp;
    if (typeof IconProp === 'function') {
      const Comp = IconProp as React.ComponentType<{ className?: string }>;
      return <Comp className="w-5 h-5 transition-colors duration-200" />;
    }
    return null;
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden group p-4 sm:p-4.5 rounded-2xl border backdrop-blur-xl transition-all duration-300 hover:scale-[1.01]',
        scheme.card,
        className
      )}
    >
      {/* Background Soft Neon Mist */}
      <div
        className="absolute -right-6 -bottom-6 w-44 h-44 rounded-full blur-2xl pointer-events-none transition-all duration-700 group-hover:scale-125 opacity-70 group-hover:opacity-100"
        style={{ background: scheme.mist }}
      />

      {/* Top Soft Gradient Accent */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r opacity-80 group-hover:opacity-100 transition-opacity',
          scheme.bar
        )}
        style={accentColor ? { background: accentColor } : undefined}
      />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {displayTitle}
          </p>
          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
              {value}
            </span>
            {trend && (
              <span
                className={cn(
                  'text-[10px] font-bold inline-flex items-center px-1.5 py-0.5 rounded-md border whitespace-nowrap shadow-2xs',
                  trend.isPositive
                    ? 'text-emerald-700 bg-emerald-50/90 border-emerald-200/70'
                    : 'text-rose-700 bg-rose-50/90 border-rose-200/70'
                )}
              >
                {trend.isPositive ? '+' : ''}
                {trend.value}
              </span>
            )}
          </div>
          {displayDesc && (
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium truncate">
              {displayDesc}
            </p>
          )}
        </div>

        <div
          className={cn(
            'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300 shadow-2xs group-hover:shadow-md group-hover:scale-105',
            scheme.iconBox
          )}
        >
          {renderIcon()}
        </div>
      </div>
    </div>
  );
}
