import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type DrawerSide = 'start' | 'end';
type DrawerSize = 'sm' | 'md' | 'lg';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  size?: DrawerSize;
  closeLabel?: string;
  className?: string;
}

const sizes: Record<DrawerSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-2xl',
};

export default function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = 'end',
  size = 'md',
  closeLabel,
  className = '',
}: DrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [hiddenTransform, setHiddenTransform] = useState('100%');

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }

    const isRtl = getComputedStyle(document.documentElement).direction === 'rtl';
    const fromEnd = side === 'end';
    const slidePositive = fromEnd !== isRtl;
    setHiddenTransform(slidePositive ? '100%' : '-100%');

    const frame = requestAnimationFrame(() => setShown(true));

    panelRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, side, onClose]);

  if (!open) return null;

  const sideClass = side === 'end' ? 'end-0' : 'start-0';
  const radiusClass = side === 'end' ? 'sm:rounded-s-2xl' : 'sm:rounded-e-2xl';

  return createPortal(
    <div className="fixed inset-0 z-[85]">
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        dir="auto"
        style={{ transform: shown ? 'translateX(0)' : `translateX(${hiddenTransform})` }}
        className={`absolute inset-y-0 ${sideClass} flex w-full ${sizes[size]} flex-col border-line bg-surface shadow-2xl outline-none transition-transform duration-300 ease-out ${radiusClass} border-s ${className}`}
      >
        {(title || closeLabel) && (
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="text-base font-semibold text-ink">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer && (
          <div className="border-t border-line bg-surface-2/60 px-5 py-3">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  );
}