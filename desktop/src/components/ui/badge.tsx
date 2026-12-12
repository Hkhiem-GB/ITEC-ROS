import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide uppercase transition-colors select-none whitespace-nowrap shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-slate-100/90 text-slate-700 border border-slate-200/80 shadow-2xs',
        primary: 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 border border-indigo-200/80 shadow-2xs',
        success: 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 border border-emerald-200/80 shadow-2xs',
        warning: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border border-amber-200/80 shadow-2xs',
        danger: 'bg-gradient-to-r from-rose-50 to-pink-50 text-rose-700 border border-rose-200/80 shadow-2xs',
        info: 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border border-blue-200/80 shadow-2xs',
        purple: 'bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-700 border border-purple-200/80 shadow-2xs',
        outline: 'text-slate-700 border border-indigo-100/90 bg-white/70 backdrop-blur-xs shadow-2xs',
      },
      size: {
        sm: 'text-[10px] px-1.5 py-0.2',
        md: 'text-xs px-2 py-0.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { Badge, badgeVariants };
