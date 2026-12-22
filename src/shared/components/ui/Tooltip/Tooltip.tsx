import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: Placement;
  delay?: number;
  disabled?: boolean;
  className?: string;
}

const GAP = 8;
const EDGE = 8;

export default function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 150,
  disabled = false,
  className = '',
}: TooltipProps) {
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const show = useCallback(() => {
    if (disabled) return;
    clearTimers();
    if (delay <= 0) {
      setOpen(true);
      return;
    }
    timerRef.current = window.setTimeout(() => setOpen(true), delay);
  }, [delay, disabled]);

  const hide = useCallback(() => {
    clearTimers();
    setOpen(false);
  }, []);

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    const bubble = bubbleRef.current;
    if (!anchor || !bubble) return;

    const a = anchor.getBoundingClientRect();
    const b = bubble.getBoundingClientRect();

    let top = 0;
    let left = 0;

    switch (placement) {
      case 'bottom':
        top = a.bottom + GAP;
        left = a.left + a.width / 2 - b.width / 2;
        break;
      case 'left':
        top = a.top + a.height / 2 - b.height / 2;
        left = a.left - b.width - GAP;
        break;
      case 'right':
        top = a.top + a.height / 2 - b.height / 2;
        left = a.right + GAP;
        break;
      default:
        top = a.top - b.height - GAP;
        left = a.left + a.width / 2 - b.width / 2;
    }

    const maxLeft = window.innerWidth - b.width - EDGE;
    const maxTop = window.innerHeight - b.height - EDGE;

    setCoords({
      top: Math.min(Math.max(top, EDGE), Math.max(maxTop, EDGE)),
      left: Math.min(Math.max(left, EDGE), Math.max(maxLeft, EDGE)),
    });
  }, [placement]);

  useLayoutEffect(() => {
    if (!open) return;
    place();

    const onScrollOrResize = () => place();
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);

    const observer = new MutationObserver(() => place());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir', 'lang', 'class'],
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('keydown', onKeyDown);
      observer.disconnect();
    };
  }, [open, place, hide]);

  useEffect(() => clearTimers, []);

  const onTouchStart = () => {
    if (disabled) return;
    clearTimers();
    setOpen(true);
    hideTimerRef.current = window.setTimeout(() => setOpen(false), 2500);
  };

  return (
    <>
      <span
        ref={anchorRef}
        className={`inline-flex ${className}`}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onTouchStart={onTouchStart}
        aria-describedby={open ? id : undefined}
      >
        {children}
      </span>

      {open &&
        createPortal(
          <div
            ref={bubbleRef}
            id={id}
            role="tooltip"
            dir="auto"
            style={{ top: coords.top, left: coords.left }}
            className="pointer-events-none fixed z-[80] max-w-xs rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium leading-relaxed text-surface shadow-lg"
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
