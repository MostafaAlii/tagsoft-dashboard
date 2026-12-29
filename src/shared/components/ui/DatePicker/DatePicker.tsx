import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const GAP = 6;
const EDGE = 8;

const pad = (n: number) => String(n).padStart(2, '0');

const toISO = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const addMonths = (date: Date, months: number) =>
  new Date(date.getFullYear(), date.getMonth() + months, 1);

const buildGrid = (month: Date) => {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = addDays(first, -first.getDay());
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};

const WEEKDAY_REF = new Date(2024, 0, 7);

function usePopover(open: boolean, onClose: () => void) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const a = anchor.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const dropUp = a.bottom + GAP + p.height > window.innerHeight && a.top > p.height + GAP;
    const top = dropUp ? a.top - p.height - GAP : a.bottom + GAP;
    const maxLeft = window.innerWidth - p.width - EDGE;

    setPos({
      top: Math.max(EDGE, top),
      left: Math.min(Math.max(a.left, EDGE), Math.max(maxLeft, EDGE)),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    place();

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onScrollOrResize = () => place();

    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open, place, onClose]);

  return { anchorRef, panelRef, pos };
}

interface CalendarProps {
  locale: string;
  month: Date;
  onMonthChange: (month: Date) => void;
  from: string | null;
  to: string | null;
  hover: string | null;
  onHover: (iso: string | null) => void;
  onPick: (iso: string) => void;
  min?: string;
  max?: string;
}

function Calendar({
  locale,
  month,
  onMonthChange,
  from,
  to,
  hover,
  onHover,
  onPick,
  min,
  max,
}: CalendarProps) {
  const days = buildGrid(month);
  const todayISO = toISO(new Date());

  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(month);

  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(addDays(WEEKDAY_REF, i)),
  );

  const isDisabled = (iso: string) =>
    (min !== undefined && iso < min) || (max !== undefined && iso > max);

  const rangeEnd = to ?? hover;

  return (
    <div className="w-72 select-none p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, -1))}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="text-sm font-semibold text-ink">{monthLabel}</div>

        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, 1))}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1">
        {weekdays.map((day, index) => (
          <div key={index} className="py-1 text-center text-xs font-medium text-muted">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const iso = toISO(day);
          const outside = day.getMonth() !== month.getMonth();
          const disabled = isDisabled(iso);
          const isStart = from === iso;
          const isEnd = to === iso;
          const inRange =
            from !== null &&
            rangeEnd !== null &&
            iso > from &&
            iso < rangeEnd;

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onPick(iso)}
              onMouseEnter={() => onHover(iso)}
              onMouseLeave={() => onHover(null)}
              className={[
                'relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-sm transition-colors',
                disabled ? 'cursor-not-allowed text-muted opacity-40' : 'text-ink hover:bg-surface-2',
                outside ? 'text-muted opacity-60' : '',
                inRange ? 'bg-brand/10 text-ink hover:bg-brand/15' : '',
                isStart || isEnd ? 'bg-brand-solid font-semibold text-white hover:bg-brand-solid' : '',
                iso === todayISO && !isStart && !isEnd ? 'ring-1 ring-brand/40' : '',
              ].join(' ')}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface DatePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  locale?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  clearLabel?: string;
  className?: string;
}

export default function DatePicker({
  value,
  onChange,
  placeholder,
  locale = document.documentElement.lang || 'ar',
  min,
  max,
  disabled = false,
  clearLabel,
  className = '',
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => fromISO(value ?? toISO(new Date())));
  const close = useCallback(() => setOpen(false), []);
  const { anchorRef, panelRef, pos } = usePopover(open, close);

  const label = value
    ? new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(fromISO(value))
    : null;

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!open) setMonth(fromISO(value ?? toISO(new Date())));
          setOpen((v) => !v);
        }}
        className={`flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-start text-sm transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className={`min-w-0 truncate ${label ? 'text-ink' : 'text-muted'}`}>
          {label ?? placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={clearLabel}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onChange(null);
              }}
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface-2 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </span>
          )}

          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4 text-muted" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 11h18" />
          </svg>
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[80] rounded-xl border border-line bg-surface shadow-xl"
          >
            <Calendar
              locale={locale}
              month={month}
              onMonthChange={setMonth}
              from={value}
              to={value}
              hover={null}
              onHover={() => {}}
              min={min}
              max={max}
              onPick={(iso) => {
                onChange(iso);
                setOpen(false);
              }}
            />
          </div>,
          document.body,
        )}
    </>
  );
}

interface DateRange {
  from: string | null;
  to: string | null;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (value: DateRange) => void;
  placeholder?: string;
  locale?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  clearLabel?: string;
  className?: string;
}

export function DateRangePicker({
  value,
  onChange,
  placeholder,
  locale = document.documentElement.lang || 'ar',
  min,
  max,
  disabled = false,
  clearLabel,
  className = '',
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [month, setMonth] = useState(() =>
    fromISO(value.from ?? toISO(new Date())),
  );
  const close = useCallback(() => {
    setOpen(false);
    setHover(null);
  }, []);
  const { anchorRef, panelRef, pos } = usePopover(open, close);

  const format = (iso: string) =>
    new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(fromISO(iso));

  const label = value.from
    ? value.to
      ? `${format(value.from)} - ${format(value.to)}`
      : format(value.from)
    : null;

  const onPick = (iso: string) => {
    if (!value.from || value.to) {
      onChange({ from: iso, to: null });
      return;
    }
    if (iso < value.from) {
      onChange({ from: iso, to: value.from });
    } else {
      onChange({ from: value.from, to: iso });
    }
    close();
  };

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!open) setMonth(fromISO(value.from ?? toISO(new Date())));
          setOpen((v) => !v);
        }}
        className={`flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-start text-sm transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className={`min-w-0 truncate ${label ? 'text-ink' : 'text-muted'}`}>
          {label ?? placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {(value.from || value.to) && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={clearLabel}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onChange({ from: null, to: null });
              }}
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface-2 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </span>
          )}

          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4 text-muted" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 11h18" />
          </svg>
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[80] rounded-xl border border-line bg-surface shadow-xl"
          >
            <Calendar
              locale={locale}
              month={month}
              onMonthChange={setMonth}
              from={value.from}
              to={value.to}
              hover={hover}
              onHover={setHover}
              min={min}
              max={max}
              onPick={onPick}
            />
          </div>,
          document.body,
        )}
    </>
  );
}