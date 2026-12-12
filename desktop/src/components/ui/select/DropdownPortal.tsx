import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface DropdownPortalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
  className?: string;
  matchTriggerWidth?: boolean;
  minWidth?: number;
  align?: 'left' | 'right';
  maxHeight?: number;
  offset?: number;
}

export function DropdownPortal({
  isOpen,
  onClose,
  triggerRef,
  children,
  className,
  matchTriggerWidth = true,
  minWidth,
  align = 'left',
  maxHeight = 280,
  offset = 6,
}: DropdownPortalProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width?: number;
    minWidth?: number;
    maxHeight: number;
    placement: 'bottom' | 'top';
  } | null>(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();

    // If trigger element has 0 size or is completely off-screen, auto close
    if (triggerRect.width === 0 && triggerRect.height === 0) {
      onClose();
      return;
    }
    if (triggerRect.bottom < 0 || triggerRect.top > window.innerHeight) {
      onClose();
      return;
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 8;

    const spaceBelow = viewportHeight - triggerRect.bottom - offset - margin;
    const spaceAbove = triggerRect.top - offset - margin;

    // Determine vertical placement: flip upwards if space below is too small and space above is larger
    const isFlipUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    const availableHeight = isFlipUp ? spaceAbove : spaceBelow;
    const calculatedMaxHeight = Math.max(120, Math.min(maxHeight, availableHeight));

    // Determine width and horizontal placement
    let calculatedWidth: number | undefined;
    let calculatedMinWidth = minWidth;
    let left: number;

    if (matchTriggerWidth) {
      calculatedWidth = triggerRect.width;
      left = triggerRect.left;
      if (left + calculatedWidth > viewportWidth - margin) {
        left = Math.max(margin, viewportWidth - calculatedWidth - margin);
      }
      if (left < margin) left = margin;
    } else {
      const menuWidth = menuRef.current?.offsetWidth || calculatedMinWidth || 220;
      if (align === 'right') {
        left = triggerRect.right - menuWidth;
      } else {
        left = triggerRect.left;
      }
      if (left + menuWidth > viewportWidth - margin) {
        left = Math.max(margin, viewportWidth - menuWidth - margin);
      }
      if (left < margin) left = margin;
    }

    // Determine top position
    let top: number;
    if (isFlipUp) {
      const menuHeight = menuRef.current?.offsetHeight || 200;
      top = Math.max(margin, triggerRect.top - offset - menuHeight);
    } else {
      top = triggerRect.bottom + offset;
    }

    setCoords({
      top,
      left,
      width: calculatedWidth,
      minWidth: calculatedMinWidth,
      maxHeight: calculatedMaxHeight,
      placement: isFlipUp ? 'top' : 'bottom',
    });
  }, [triggerRef, matchTriggerWidth, minWidth, align, maxHeight, offset, onClose]);

  // Initial and reactive position calculation
  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    } else {
      setCoords(null);
    }
  }, [isOpen, updatePosition]);

  // Second pass to refine position if flipped up (since menu height is exact after first DOM render)
  useLayoutEffect(() => {
    if (isOpen && coords?.placement === 'top' && menuRef.current && triggerRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const menuHeight = menuRef.current.offsetHeight;
      const refinedTop = Math.max(8, triggerRect.top - offset - menuHeight);
      if (Math.abs(refinedTop - coords.top) > 2) {
        setCoords((prev) => (prev ? { ...prev, top: refinedTop } : null));
      }
    }
  }, [isOpen, coords?.placement, coords?.top, offset, triggerRef]);

  // Listen to window scroll (capturing all container scrolls like modals/cards) and window resize
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      updatePosition();
    };

    // capture: true listens to scrolls inside dialogs, modals, cards, as well as the window
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, updatePosition]);

  // Outside click & Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen || !coords) return null;

  return createPortal(
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        width: coords.width ? `${coords.width}px` : undefined,
        minWidth: coords.minWidth ? `${coords.minWidth}px` : undefined,
        maxHeight: `${coords.maxHeight}px`,
        zIndex: 99999,
      }}
      className={cn(
        'rounded-2xl border border-indigo-100/90 bg-white/95 backdrop-blur-2xl shadow-2xl shadow-indigo-500/15 overflow-hidden flex flex-col',
        coords.placement === 'top'
          ? 'animate-in fade-in-0 zoom-in-95 origin-bottom'
          : 'animate-in fade-in-0 zoom-in-95 origin-top',
        className
      )}
    >
      {children}
    </div>,
    document.body
  );
}
