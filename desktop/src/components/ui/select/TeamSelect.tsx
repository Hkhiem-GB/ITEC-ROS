import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Team } from '@/types';
import { ChevronDown, Check, Shield, Search, X, Lock, Users } from 'lucide-react';
import { DropdownPortal } from './DropdownPortal';

export interface TeamSelectProps {
  value?: string;
  onChange: (teamId: string) => void;
  teams: Team[];
  maxTeamMembers?: number; // 4 for Free Fire, 5 for Liên Quân
  label?: string;
  error?: string;
  disabled?: boolean;
  allowUnassigned?: boolean;
  className?: string;
}

export function TeamSelect({
  value,
  onChange,
  teams,
  maxTeamMembers = 4,
  label,
  error,
  disabled = false,
  allowUnassigned = false,
  className,
}: TeamSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedTeam = teams.find((t) => t.id === value);

  useEffect(() => {
    if (isOpen && teams.length > 5) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, teams.length]);

  const filteredTeams = teams.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (teamId: string, isFull: boolean) => {
    if (isFull) return;
    onChange(teamId);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div ref={containerRef} className={cn('relative w-full space-y-1', className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-indigo-500" />
            {label}
          </label>
          <span className="text-[10px] text-slate-400 font-medium">
            Tối đa {maxTeamMembers} tuyển thủ/đội
          </span>
        </div>
      )}

      {/* Trigger Button */}
      <button
        ref={triggerButtonRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between gap-2 h-10 px-3 rounded-xl border bg-white/90 backdrop-blur-md text-slate-800 shadow-2xs font-medium transition-all duration-200 cursor-pointer select-none text-left',
          isOpen
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50',
          error && 'border-rose-400 ring-2 ring-rose-400/20',
          disabled && 'opacity-50 cursor-not-allowed bg-slate-100'
        )}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedTeam ? (
            <div className="flex items-center gap-2 truncate">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center text-[10px] font-mono font-black shrink-0">
                #{selectedTeam.seedNumber || 1}
              </span>
              <span className="font-bold text-xs text-slate-900 truncate">
                {selectedTeam.name}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                {selectedTeam.members.length}/{maxTeamMembers} TV
              </span>
              {selectedTeam.isLocked && (
                <span title="Đội đã khóa">
                  <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                </span>
              )}
            </div>
          ) : value === 'UNASSIGNED' ? (
            <span className="text-xs text-slate-500 italic">Tự do (Chưa vào đội)</span>
          ) : (
            <span className="text-xs text-slate-400">Chọn đội tuyển...</span>
          )}
        </div>

        <ChevronDown
          className={cn(
            'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200',
            isOpen && 'transform rotate-180 text-indigo-600'
          )}
        />
      </button>

      {/* Dropdown Menu Rendered via DropdownPortal */}
      <DropdownPortal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSearch('');
        }}
        triggerRef={triggerButtonRef}
      >
        {teams.length > 5 && (
          <div className="p-2 border-b border-slate-100 bg-slate-50/50 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên đội tuyển..."
                className="w-full h-8 pl-8 pr-7 text-xs bg-white rounded-lg border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="overflow-y-auto p-1.5 space-y-1 flex-1 overscroll-contain">
          {allowUnassigned && (
            <div
              onClick={() => handleSelect('UNASSIGNED', false)}
              className={cn(
                'flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer select-none',
                value === 'UNASSIGNED'
                  ? 'bg-slate-100 font-bold text-slate-900'
                  : 'hover:bg-slate-50 text-slate-600'
              )}
            >
              <span className="italic">Tự do (Chưa xếp vào đội)</span>
              {value === 'UNASSIGNED' && <Check className="w-3.5 h-3.5 text-indigo-600" />}
            </div>
          )}

          {teams.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 space-y-1">
              <Users className="w-4 h-4 text-slate-300 mx-auto" />
              <p>Chưa có đội tuyển nào trong giải đấu này.</p>
              <p className="text-[10px] text-slate-400">Vui lòng tạo đội tuyển trước khi gán thành viên.</p>
            </div>
          ) : filteredTeams.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              Không tìm thấy đội tuyển phù hợp
            </div>
          ) : (
            filteredTeams.map((t) => {
              const isSelected = t.id === value;
              const isFull = !isSelected && t.members.length >= maxTeamMembers;

              return (
                <div
                  key={t.id}
                  onClick={() => handleSelect(t.id, isFull)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-xl text-xs transition-all cursor-pointer select-none',
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-950 font-bold border border-indigo-200/80 shadow-2xs'
                      : isFull
                      ? 'bg-slate-50/60 opacity-60 cursor-not-allowed hover:bg-slate-50/60'
                      : 'hover:bg-slate-50 text-slate-700'
                  )}
                >
                  <div className="flex items-center gap-2.5 truncate pr-2">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                      #{t.seedNumber || 1}
                    </span>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-bold text-xs truncate">{t.name}</span>
                        {t.isLocked && (
                          <span title="Đã khóa">
                            <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <span>
                          {t.members.length > 0
                            ? t.members.map((m) => m.position).join(', ')
                            : 'Chưa có thành viên'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                        isFull
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : t.members.length === 0
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      )}
                    >
                      {isFull ? `Đã đủ (${t.members.length}/${maxTeamMembers})` : `${t.members.length}/${maxTeamMembers} TV`}
                    </span>

                    {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DropdownPortal>

      {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
