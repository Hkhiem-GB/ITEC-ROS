import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionText,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const btnText = actionText || actionLabel;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-10 text-center rounded-2xl border border-dashed border-slate-200 bg-white my-4 shadow-2xs',
        className
      )}
    >
      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 mb-3 shadow-2xs">
        {icon || <Inbox className="w-6 h-6 text-slate-400" />}
      </div>
      <h4 className="text-sm font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">{description}</p>
      {btnText && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {btnText}
        </Button>
      )}
    </div>
  );
}
