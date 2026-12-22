import { useEffect, useMemo, useRef, useState } from 'react';

interface FileUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  disabled?: boolean;
  dropLabel?: string;
  browseLabel?: string;
  hintLabel?: string;
  removeLabel?: string;
  wrongTypeLabel?: string;
  tooLargeLabel?: (maxSizeMB: number) => string;
  className?: string;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const matchesAccept = (file: File, accept?: string) => {
  if (!accept) return true;
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
};

export default function FileUpload({
  files,
  onChange,
  accept,
  multiple = true,
  maxSizeMB,
  disabled = false,
  dropLabel,
  browseLabel,
  hintLabel,
  removeLabel,
  wrongTypeLabel,
  tooLargeLabel,
  className = '',
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previews = useMemo(
    () =>
      files.map((file) =>
        file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      ),
    [files],
  );

  useEffect(
    () => () => {
      previews.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    },
    [previews],
  );

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;

    const incoming = Array.from(list);
    const accepted: File[] = [];
    let nextError: string | null = null;

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        nextError = wrongTypeLabel ?? null;
        continue;
      }
      if (maxSizeMB !== undefined && file.size > maxSizeMB * 1024 * 1024) {
        nextError = tooLargeLabel ? tooLargeLabel(maxSizeMB) : null;
        continue;
      }
      accepted.push(file);
    }

    setError(nextError);
    if (accepted.length === 0) return;

    onChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
  };

  const removeAt = (index: number) => {
    setError(null);
    onChange(files.filter((_, i) => i !== index));
  };

  const openPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          if (disabled) return;
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current -= 1;
          if (dragDepth.current <= 0) {
            dragDepth.current = 0;
            setDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          if (disabled) return;
          addFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed px-4 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
          disabled
            ? 'cursor-not-allowed border-line bg-surface-2/40 opacity-60'
            : dragging
              ? 'border-brand bg-brand/5'
              : 'border-line bg-surface-2/40 hover:border-brand/40 hover:bg-brand/5'
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-muted" aria-hidden="true">
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2" />
        </svg>

        <div className="text-sm text-ink">
          {dropLabel}{' '}
          <span className="font-semibold text-brand underline underline-offset-2">
            {browseLabel}
          </span>
        </div>

        {hintLabel && <div className="text-xs text-muted">{hintLabel}</div>}

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2"
            >
              {previews[index] ? (
                <img
                  src={previews[index] as string}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-md object-cover"
                />
              ) : (
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-muted">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                    <path d="M14 3v5h5" />
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2Z" />
                  </svg>
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-ink">{file.name}</div>
                <div className="text-xs text-muted">{formatSize(file.size)}</div>
              </div>

              <button
                type="button"
                onClick={() => removeAt(index)}
                disabled={disabled}
                aria-label={removeLabel}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}