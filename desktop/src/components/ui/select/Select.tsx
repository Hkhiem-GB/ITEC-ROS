import React, { useState, useRef, useEffect, useId } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { DropdownPortal } from './DropdownPortal';

export interface SelectOption {
  value: string;
  label: string;
  subLabel?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  value?: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  subLabel?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  triggerClassName?: string;
  dropdownClassName?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function Select({
  value,
  onChange,
  options,
  placeholder = 'Chọn một mục...',
  label,
  subLabel,
  error,
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Tìm kiếm...',
  className,
  triggerClassName,
  dropdownClassName,
  icon,
  size = 'md',
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selectId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  // Auto-enable search if more than 7 options
  const isSearchActive = searchable || options.length > 7;

  const filteredOptions = isSearchActive
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(search.toLowerCase()) ||
          (opt.subLabel && opt.subLabel.toLowerCase().includes(search.toLowerCase()))
      )
    : options;

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Focus search input when open
  useEffect(() => {
    if (isOpen && isSearchActive) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, isSearchActive]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === 'Enter' || e.key === ' ') {
      if (!isOpen) {
        e.preventDefault();
        setIsOpen(true);
      } else if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        e.preventDefault();
        const opt = filteredOptions[highlightedIndex];
        if (!opt.disabled) {
          onChange(opt.value);
          setIsOpen(false);
          setSearch('');
        }
      }
    } else if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
        setSearch('');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen) {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
      }
    }
  };

  const handleSelect = (val: string, isDisabled?: boolean) => {
    if (isDisabled) return;
    onChange(val);
    setIsOpen(false);
    setSearch('');
  };

  const sizeClasses = {
    sm: 'h-8 px-2.5 text-xs rounded-lg',
    md: 'h-9 px-3 text-xs rounded-xl',
    lg: 'h-11 px-4 text-sm rounded-xl',
  };

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full space-y-1', className)}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={selectId} className="block text-xs font-bold text-slate-700">
            {label}
          </label>
          {subLabel && <span className="text-[11px] text-slate-400">{subLabel}</span>}
        </div>
      )}

      {/* Trigger Button */}
      <button
        ref={triggerButtonRef}
        id={selectId}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between gap-2 border bg-white/85 backdrop-blur-xl text-slate-800 shadow-2xs font-medium transition-all duration-200 cursor-pointer select-none text-left',
          sizeClasses[size],
          isOpen
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm bg-white'
            : 'border-indigo-100/90 hover:border-indigo-300 hover:bg-white',
          error && 'border-rose-400 ring-2 ring-rose-400/20',
          disabled && 'opacity-50 cursor-not-allowed bg-slate-100',
          triggerClassName
        )}
      >
        <div className="flex items-center gap-2 truncate">
          {icon && <span className="shrink-0 text-slate-400">{icon}</span>}
          {selectedOption ? (
            <div className="flex items-center gap-2 truncate">
              {selectedOption.icon && <span className="shrink-0">{selectedOption.icon}</span>}
              <span className="truncate font-semibold text-slate-900">{selectedOption.label}</span>
              {selectedOption.badge && <span className="shrink-0">{selectedOption.badge}</span>}
            </div>
          ) : (
            <span className="text-slate-400 truncate">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          className={cn(
            'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200',
            isOpen && 'transform rotate-180 text-indigo-600'
          )}
        />
      </button>

      {/* Popup Menu Rendered via DropdownPortal */}
      <DropdownPortal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSearch('');
        }}
        triggerRef={triggerButtonRef}
        className={dropdownClassName}
      >
        {/* Search box if enabled */}
        {isSearchActive && (
          <div className="p-2 border-b border-indigo-50 bg-indigo-50/20 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setHighlightedIndex(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full h-8 pl-8 pr-7 text-xs bg-white rounded-lg border border-indigo-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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

        {/* Options List */}
        <div ref={listRef} className="overflow-y-auto p-1.5 space-y-0.5 flex-1 overscroll-contain">
          {filteredOptions.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 space-y-1">
              <Search className="w-4 h-4 text-slate-300 mx-auto" />
              <p>Không tìm thấy kết quả phù hợp</p>
            </div>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;

              return (
                <div
                  key={opt.value}
                  onClick={() => handleSelect(opt.value, opt.disabled)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={cn(
                    'flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer select-none',
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-950 font-bold border border-indigo-100/80 shadow-2xs'
                      : isHighlighted
                      ? 'bg-slate-100/80 text-slate-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-50',
                    opt.disabled && 'opacity-40 cursor-not-allowed hover:bg-transparent'
                  )}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <div className="truncate">
                      <span className="block truncate">{opt.label}</span>
                      {opt.subLabel && (
                        <span className="block text-[10px] text-slate-400 font-normal truncate">
                          {opt.subLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && <span>{opt.badge}</span>}
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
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
