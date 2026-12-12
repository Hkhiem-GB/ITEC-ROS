import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { FREE_FIRE_MAP_LIST, getMapById, FreeFireMapId } from '@/constants/maps';
import { ChevronDown, Check, Compass } from 'lucide-react';
import { DropdownPortal } from './DropdownPortal';

export interface MapSelectProps {
  value?: string;
  onChange: (mapId: FreeFireMapId) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function MapSelect({
  value,
  onChange,
  label,
  error,
  disabled = false,
  className,
}: MapSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);

  const selectedMap = getMapById(value) || FREE_FIRE_MAP_LIST[0];

  const handleSelect = (mapId: FreeFireMapId) => {
    onChange(mapId);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative w-full space-y-1', className)}>
      {label && (
        <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-indigo-500" />
          {label}
        </label>
      )}

      {/* Trigger Button with Visual Thumbnail */}
      <button
        ref={triggerButtonRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between gap-3 p-2 rounded-xl border bg-white/90 backdrop-blur-md text-slate-800 shadow-2xs font-medium transition-all duration-200 cursor-pointer select-none text-left',
          isOpen
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50',
          error && 'border-rose-400 ring-2 ring-rose-400/20',
          disabled && 'opacity-50 cursor-not-allowed bg-slate-100'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={selectedMap.thumbnail}
            alt={selectedMap.name}
            className="w-12 h-8 rounded-lg object-cover shadow-2xs shrink-0 border border-slate-200/80"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-slate-900 truncate">
                {selectedMap.name}
              </span>
              <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">
                ({selectedMap.internationalName})
              </span>
            </div>
            <p className="text-[10px] text-slate-500 truncate max-w-[200px]">
              {selectedMap.description}
            </p>
          </div>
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
        className="p-2 space-y-1"
      >
        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
          Chọn 1 trong 5 bản đồ chuẩn Free Fire:
        </div>

        <div className="space-y-1 overflow-y-auto flex-1 overscroll-contain">
          {FREE_FIRE_MAP_LIST.map((m) => {
            const isSelected = m.id === selectedMap.id;

            return (
              <div
                key={m.id}
                onClick={() => handleSelect(m.id)}
                className={cn(
                  'flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer select-none',
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-50/90 to-purple-50/90 border border-indigo-200/80 shadow-2xs'
                    : 'hover:bg-slate-50 text-slate-700'
                )}
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <img
                    src={m.thumbnail}
                    alt={m.name}
                    className="w-14 h-9 rounded-lg object-cover shadow-xs shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900">
                        {m.name}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 font-mono uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                        {m.internationalName}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate max-w-xs mt-0.5">
                      {m.description}
                    </p>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DropdownPortal>

      {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
