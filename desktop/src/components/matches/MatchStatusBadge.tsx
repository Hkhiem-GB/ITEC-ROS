import React from 'react';
import { cn } from '@/lib/utils';
import { MatchStatus } from '@/types';

export interface MatchStatusBadgeProps {
  status: MatchStatus | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  className?: string;
}

export function MatchStatusBadge({ status, className }: MatchStatusBadgeProps) {
  if (status === 'COMPLETED') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-300 shadow-2xs select-none',
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
        Đã thi đấu
      </span>
    );
  }

  if (status === 'IN_PROGRESS') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100/90 text-amber-900 border border-amber-300 shadow-2xs select-none',
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse shrink-0" />
        Đang thi đấu
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs select-none',
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
      Chưa thi đấu
    </span>
  );
}

export const MATCH_STATUS_OPTIONS = [
  { value: 'SCHEDULED', label: 'Chưa thi đấu' },
  { value: 'IN_PROGRESS', label: 'Đang thi đấu' },
  { value: 'COMPLETED', label: 'Đã thi đấu' },
];
