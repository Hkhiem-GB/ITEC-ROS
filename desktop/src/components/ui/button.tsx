import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-sm shadow-indigo-500/25 border border-indigo-400/30 hover:brightness-105 active:scale-[0.98]',
        aurora:
          'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/20 hover:shadow-purple-500/35 hover:brightness-110 border border-white/20',
        neon:
          'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white shadow-md shadow-cyan-500/20 hover:shadow-cyan-500/35 hover:brightness-110 border border-white/20',
        secondary:
          'bg-white/80 backdrop-blur-md text-slate-700 border border-slate-200/90 shadow-2xs hover:bg-white hover:text-slate-900 hover:border-indigo-200 hover:shadow-xs',
        glass:
          'bg-white/70 backdrop-blur-xl text-slate-700 border border-indigo-100/80 shadow-2xs hover:bg-white/95 hover:text-indigo-600 hover:border-indigo-300',
        outline:
          'border border-indigo-200/80 bg-white/40 backdrop-blur-xs text-slate-700 hover:bg-white hover:text-slate-900 hover:border-indigo-300',
        ghost:
          'bg-transparent text-slate-600 hover:bg-indigo-50/60 hover:text-indigo-600',
        danger:
          'bg-gradient-to-r from-rose-600 to-pink-600 text-white hover:from-rose-500 hover:to-pink-500 shadow-sm border border-rose-400/30 shadow-rose-500/20',
        success:
          'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 shadow-sm border border-emerald-400/30 shadow-emerald-500/20',
        glow:
          'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-500/25 hover:brightness-110',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-lg',
        md: 'h-9 px-4 py-2 text-xs font-semibold rounded-xl',
        lg: 'h-10 px-5 text-sm font-bold rounded-xl',
        icon: 'h-9 w-9 p-0 rounded-xl',
        'icon-sm': 'h-7 w-7 p-0 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
