import React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1 border-b border-slate-200 overflow-x-auto no-scrollbar',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'group relative flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer',
              isActive
                ? 'text-[var(--accent-primary)] font-bold'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg'
            )}
          >
            {tab.icon && (
              <span
                className={cn(
                  'transition-colors',
                  isActive ? 'text-[var(--accent-primary)]' : 'text-slate-400 group-hover:text-slate-600'
                )}
              >
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                  isActive
                    ? 'bg-indigo-50 text-[var(--accent-primary)] border border-indigo-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                )}
              >
                {tab.badge}
              </span>
            )}
            {/* Active bottom highlight bar */}
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)] shadow-sm" />
            )}
          </button>
        );
      })}
    </div>
  );
}
