import React from 'react';
import { cn } from '@/lib/utils';

export interface LogoProps {
  collapsed?: boolean;
  variant?: 'primary' | 'icon';
  size?: 'sm' | 'md' | 'sidebar' | 'lg' | 'xl';
  className?: string;
  imgClassName?: string;
}

/**
 * Official ITECROS Brand Logo Component
 * - Uses exact primary-logo.svg for horizontal full brand logo
 * - Uses exact app-icon.svg for compact / collapsed monogram icon
 * - Strictly maintains vector aspect ratios without distortion
 */
export function Logo({
  collapsed = false,
  variant,
  size = 'md',
  className,
  imgClassName,
}: LogoProps) {
  const isIconOnly = collapsed || variant === 'icon';
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const primaryLogoSrc = `${normalizedBase}assets/brand/primary-logo.svg`;
  const appIconSrc = `${normalizedBase}assets/brand/app-icon.svg`;

  if (isIconOnly) {
    const iconSizeClasses = {
      sm: 'w-6 h-6',
      md: 'w-8 h-8',
      sidebar: 'w-9 h-9',
      lg: 'w-10 h-10',
      xl: 'w-14 h-14',
    };

    return (
      <div className={cn('flex items-center justify-center select-none shrink-0', className)}>
        <img
          src={appIconSrc}
          alt="ITECROS App Icon"
          className={cn(
            'object-contain transition-transform duration-200 hover:scale-105',
            iconSizeClasses[size],
            imgClassName
          )}
        />
      </div>
    );
  }

  const primarySizeClasses = {
    sm: 'h-7 max-w-[150px]',
    md: 'h-10 max-w-[200px]',
    sidebar: 'h-11 max-w-[215px]',
    lg: 'h-14 max-w-[280px]',
    xl: 'h-18 max-w-[340px]',
  };

  return (
    <div className={cn('flex items-center select-none shrink-0', className)}>
      <img
        src={primaryLogoSrc}
        alt="ITECROS — Esports Tournament System"
        className={cn(
          'w-auto object-contain transition-opacity duration-200 hover:opacity-95',
          primarySizeClasses[size],
          imgClassName
        )}
      />
    </div>
  );
}
