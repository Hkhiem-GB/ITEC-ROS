import * as React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'aurora' | 'elevated' | 'cyan' | 'coral';
  glow?: 'none' | 'purple' | 'cyan' | 'pink' | 'coral' | 'blue';
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'glass', glow = 'none', ...props }, ref) => {
    const variantClasses = {
      default:
        'bg-gradient-to-br from-indigo-50/95 via-purple-50/85 to-cyan-50/75 backdrop-blur-2xl border border-indigo-200/90 shadow-[0_8px_32px_-4px_rgba(99,102,241,0.12)] hover:border-indigo-400 hover:shadow-[0_12px_36px_-4px_rgba(99,102,241,0.22)]',
      glass:
        'bg-gradient-to-br from-white/70 via-indigo-50/75 to-purple-50/65 backdrop-blur-2xl border border-indigo-200/90 shadow-[0_8px_32px_0_rgba(99,102,241,0.12)] hover:shadow-[0_12px_40px_-4px_rgba(99,102,241,0.22)] hover:border-indigo-400',
      aurora:
        'bg-gradient-to-br from-purple-100/90 via-pink-50/80 to-cyan-50/70 backdrop-blur-2xl border border-purple-300/90 shadow-[0_8px_32px_-4px_rgba(139,92,246,0.18)] hover:border-purple-400 hover:shadow-[0_12px_36px_-4px_rgba(139,92,246,0.28)]',
      elevated:
        'bg-gradient-to-br from-indigo-100/95 via-purple-50/90 to-white/80 backdrop-blur-2xl border border-indigo-300/90 shadow-[0_14px_40px_-6px_rgba(99,102,241,0.18)] hover:border-indigo-400',
      cyan:
        'bg-gradient-to-br from-cyan-100/90 via-sky-50/80 to-blue-50/70 backdrop-blur-2xl border border-cyan-300/90 shadow-[0_8px_32px_-4px_rgba(6,182,212,0.18)] hover:border-cyan-400',
      coral:
        'bg-gradient-to-br from-rose-100/90 via-orange-50/80 to-amber-50/70 backdrop-blur-2xl border border-rose-300/90 shadow-[0_8px_32px_-4px_rgba(244,63,94,0.18)] hover:border-rose-400',
    };

    const glowClasses = {
      none: '',
      purple: 'hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.25)]',
      cyan: 'hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.25)]',
      pink: 'hover:shadow-[0_0_30px_-5px_rgba(244,63,94,0.25)]',
      coral: 'hover:shadow-[0_0_30px_-5px_rgba(249,115,22,0.25)]',
      blue: 'hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.25)]',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl border transition-all duration-200',
          variantClasses[variant],
          glowClasses[glow],
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 p-5 border-b border-indigo-100/60', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-sm font-bold leading-none tracking-tight text-slate-900', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-xs text-slate-500 leading-relaxed', className)} {...props} />
));
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-5 pt-4', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center p-5 pt-0 border-t border-slate-100/80 mt-4', className)}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
