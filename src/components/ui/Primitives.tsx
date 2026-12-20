import React, { useEffect } from 'react';
import { AlertCircle, Loader2, WifiOff, X } from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp.ts';

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 420,
  className = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  const animated = useCountUp(value, durationMs);
  const formatted =
    decimals > 0 ? animated.toFixed(decimals) : String(Math.round(animated));
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-control transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap shrink-0';
  const variants = {
    primary: 'bg-accent-lime text-bg hover:bg-accent-lime/90 font-semibold',
    secondary: 'bg-bg-elevated text-ink-primary border border-border-subtle hover:bg-bg-hover',
    ghost: 'text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated',
    danger: 'bg-accent-coral/15 text-accent-coral border border-accent-coral/30 hover:bg-accent-coral/25',
  };
  const sizes = {
    sm: 'text-xs px-3 min-h-[36px]',
    md: 'text-sm px-4 min-h-[42px]',
    lg: 'text-sm px-5 min-h-[46px] font-semibold',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-control text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated transition-colors duration-150 active:scale-[0.96] disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className = '',
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card border border-border-subtle bg-bg-surface ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  label,
  error,
  className = '',
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full min-h-[42px] rounded-control border border-border-subtle bg-bg-elevated px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-lime/60 transition-colors ${error ? 'border-accent-coral/60' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-accent-coral">{error}</span>}
    </div>
  );
}

export function Select({
  label,
  className = '',
  id,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      {label && (
        <label htmlFor={selectId} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full min-h-[42px] rounded-control border border-border-subtle bg-bg-elevated px-3 text-sm text-ink-primary focus:border-accent-lime/60 ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({
  label,
  className = '',
  id,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      {label && (
        <label htmlFor={textareaId} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`w-full rounded-control border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-lime/60 ${className}`}
        {...props}
      />
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (val: T) => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex rounded-control border border-border-subtle bg-bg p-0.5 ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-[6px] px-3 py-1.5 min-h-[34px] text-xs font-medium transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 ${
              active
                ? 'bg-bg-elevated text-ink-primary border border-border-subtle'
                : 'text-ink-secondary hover:text-ink-primary border border-transparent'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function ProgressBar({
  label,
  value,
  max,
  unit = 'g',
  colorClass = 'bg-accent-lime',
  warnOver = false,
}: {
  label: string;
  value: number;
  max: number;
  unit?: string;
  colorClass?: string;
  warnOver?: boolean;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const over = max > 0 && value > max * 1.05;
  const barColor = warnOver && over ? 'bg-accent-coral' : colorClass;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-ink-secondary font-medium truncate">{label}</span>
        <span className="font-mono tabular-nums text-ink-primary font-medium shrink-0">
          <AnimatedNumber value={value} />
          <span className="text-ink-muted font-normal">
            /{Math.round(max)}
            {unit}
          </span>
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-bg-elevated overflow-hidden">
        <div
          className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${barColor}`}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}

export function CircularProgress({
  value,
  max,
  size = 140,
  stroke = 10,
  centerTop,
  centerBottom,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  centerTop: React.ReactNode;
  centerBottom: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  const over = max > 0 && value > max * 1.05;
  const dashOffset = c * (1 - ratio);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#22272D"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={over ? '#F87171' : '#A3E635'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset,stroke] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="text-2xl font-mono font-semibold tabular-nums tracking-tight text-ink-primary leading-none">
          {centerTop}
        </span>
        <span className="text-[11px] text-ink-secondary mt-1.5">{centerBottom}</span>
      </div>
    </div>
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidthClass = 'sm:max-w-2xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-pr-fade absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className={`animate-pr-sheet relative z-10 w-full ${maxWidthClass} max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-card border border-border-subtle bg-bg-surface`}>
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3 shrink-0">
          <h2 className="text-sm font-semibold text-ink-primary truncate">{title}</h2>
          <IconButton onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-border-subtle px-5 py-3 pb-safe bg-bg-surface shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-control bg-bg-elevated ${className}`} />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <div className="h-10 w-10 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center text-ink-muted mb-3">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-ink-primary">{title}</p>
      <p className="text-xs text-ink-secondary mt-1 max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-card border border-accent-coral/30 bg-accent-coral/10 p-4 flex items-start gap-3">
      <AlertCircle className="h-4 w-4 text-accent-coral shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ink-primary">{message}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2.5">
            Retry
          </Button>
        )}
      </div>
    </div>
  );
}

export function OfflineBanner() {
  return (
    <div className="bg-accent-amber/15 border-b border-accent-amber/30 px-4 py-1.5 text-xs text-accent-amber flex items-center justify-center gap-2">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline mode — showing cached records. Cloud sync paused.</span>
    </div>
  );
}
