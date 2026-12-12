import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { GameId } from '@/types';
import { getGameById } from '@/constants/games';
import { ChevronDown, Check, Crosshair } from 'lucide-react';
import { DropdownPortal } from './DropdownPortal';

export interface PositionSelectProps {
  value?: string;
  onChange: (position: string) => void;
  gameId: GameId;
  occupiedPositions?: string[]; // positions already occupied in the target team
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function PositionSelect({
  value,
  onChange,
  gameId,
  occupiedPositions = [],
  label,
  error,
  disabled = false,
  className,
}: PositionSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);

  const game = getGameById(gameId) || getGameById('free_fire')!;
  const roles = game.roles;

  const selectedRole = roles.find(
    (r) => r.key.toUpperCase() === value?.toUpperCase() || r.name.toUpperCase() === value?.toUpperCase()
  );

  const handleSelect = (posKey: string, isOccupied: boolean) => {
    if (isOccupied) return;
    onChange(posKey);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative w-full space-y-1', className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-indigo-500" />
            {label}
          </label>
          <span className="text-[10px] text-slate-400 font-medium">1 người/vị trí/đội</span>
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
          {selectedRole ? (
            <div className="flex items-center gap-2 truncate">
              <span
                className="px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 font-mono"
                style={{
                  backgroundColor: selectedRole.badgeBg,
                  color: selectedRole.color,
                  borderColor: selectedRole.badgeBorder,
                }}
              >
                {selectedRole.key}
              </span>
              <span className="font-bold text-xs text-slate-900 truncate">
                {selectedRole.name}
              </span>
              <span className="text-[10px] text-slate-400 truncate hidden sm:inline">
                ({selectedRole.description})
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-400">Chọn vị trí thi đấu...</span>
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
        onClose={() => setIsOpen(false)}
        triggerRef={triggerButtonRef}
        className="p-1.5 space-y-1"
      >
        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
          Vị trí chiến thuật {game.name}:
        </div>

        <div className="space-y-1 overflow-y-auto flex-1 overscroll-contain">
          {roles.map((r) => {
            const isSelected = selectedRole?.key === r.key;
            const isOccupied = !isSelected && occupiedPositions.includes(r.key.toUpperCase());

            return (
              <div
                key={r.key}
                onClick={() => handleSelect(r.key, isOccupied)}
                className={cn(
                  'flex items-center justify-between p-2 rounded-xl text-xs transition-all cursor-pointer select-none',
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-950 font-bold border border-indigo-200/80 shadow-2xs'
                    : isOccupied
                    ? 'bg-slate-50/70 opacity-50 cursor-not-allowed hover:bg-slate-50/70'
                    : 'hover:bg-slate-50 text-slate-700'
                )}
              >
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 font-mono"
                    style={{
                      backgroundColor: r.badgeBg,
                      color: r.color,
                      borderColor: r.badgeBorder,
                    }}
                  >
                    {r.key}
                  </span>
                  <div className="truncate">
                    <span className="font-bold text-xs text-slate-800 block truncate">
                      {r.name}
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {r.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isOccupied && (
                    <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full font-medium">
                      Đã có người
                    </span>
                  )}
                  {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                </div>
              </div>
            );
          })}
        </div>
      </DropdownPortal>

      {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
