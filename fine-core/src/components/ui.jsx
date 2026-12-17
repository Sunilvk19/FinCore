import { useEffect } from "react";

const cx = (...parts) => parts.filter(Boolean).join(" ");

export const Spinner = ({ className = "h-5 w-5" }) => (
  <svg className={cx("animate-spin text-emerald-600", className)} viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
  </svg>
);

export const PageLoader = ({ label = "Loading…" }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
    <Spinner /> {label}
  </div>
);

const variants = {
  primary: "bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-emerald-300",
  secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 disabled:text-slate-400",
  danger: "bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300",
  ghost: "text-slate-600 hover:bg-slate-100",
};

export const Button = ({ variant = "primary", loading = false, className, children, disabled, ...props }) => (
  <button
    className={cx(
      "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed",
      variants[variant],
      className,
    )}
    disabled={disabled || loading}
    {...props}
  >
    {loading && <Spinner className="h-4 w-4 text-current" />}
    {children}
  </button>
);

export const Alert = ({ type = "error", children, onClose }) => {
  if (!children) return null;
  const styles = {
    error: "border-rose-200 bg-rose-50 text-rose-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-sky-200 bg-sky-50 text-sky-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
  };
  return (
    <div role="alert" className={cx("flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm", styles[type])}>
      <div>{children}</div>
      {onClose && (
        <button onClick={onClose} className="text-lg leading-none opacity-60 hover:opacity-100" aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
};

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
  </label>
);

const inputBase =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-100";

export const Input = ({ className, ...props }) => <input className={cx(inputBase, className)} {...props} />;
export const Select = ({ className, children, ...props }) => (
  <select className={cx(inputBase, className)} {...props}>
    {children}
  </select>
);
export const Textarea = ({ className, ...props }) => <textarea className={cx(inputBase, className)} {...props} />;

export const Card = ({ className, children }) => (
  <section className={cx("rounded-2xl border border-slate-200 bg-white shadow-xs", className)}>{children}</section>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const EmptyState = ({ title, message, action }) => (
  <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-2xl">📭</div>
    <h3 className="font-semibold text-slate-800">{title}</h3>
    {message && <p className="max-w-sm text-sm text-slate-500">{message}</p>}
    {action}
  </div>
);

export const Badge = ({ tone = "slate", children }) => {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-rose-100 text-rose-700",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-sky-100 text-sky-700",
    purple: "bg-violet-100 text-violet-700",
  };
  return <span className={cx("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
};

export const ProgressBar = ({ value, max }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const color = value > max ? "bg-rose-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={cx("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
    </div>
  );
};

export const Modal = ({ title, onClose, children, size = "max-w-lg" }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onMouseDown={onClose}>
      <div
        className={cx("max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-xl", size)}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmDialog = ({ title, message, confirmLabel = "Delete", loading, onConfirm, onCancel }) => (
  <Modal title={title} onClose={onCancel} size="max-w-sm">
    <p className="text-sm text-slate-600">{message}</p>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      <Button variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
    </div>
  </Modal>
);

/** Works with a Spring `Page` (zero-based `number`). */

export const Pagination = ({ page, onChange }) => {
    if (!page) return null;

    const current = page.number ?? 0;
    const totalPages = page.totalPages ?? 0;
    const totalElements = page.totalElements ?? 0;
    const pageSize = page.size ?? 10;

    const startRecord =
        totalElements === 0
            ? 0
            : current * pageSize + 1;

    const endRecord = Math.min(
        (current + 1) * pageSize,
        totalElements
    );

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4">

      <span className="text-sm text-slate-500">
        Showing {startRecord}–{endRecord} of {totalElements} records
      </span>

            <div className="flex items-center gap-3">

        <span className="text-sm text-slate-500">
          Page {totalPages === 0 ? 0 : current + 1} of {totalPages}
        </span>

                <Button
                    variant="secondary"
                    disabled={current <= 0}
                    onClick={() => onChange(current - 1)}
                >
                    Previous
                </Button>

                <Button
                    variant="secondary"
                    disabled={totalPages === 0 || current >= totalPages - 1}
                    onClick={() => onChange(current + 1)}
                >
                    Next
                </Button>

            </div>
        </div>
    );
};


export const StatCard = ({ label, value, tone = "slate", hint }) => {
  const tones = { slate: "text-slate-900", green: "text-emerald-600", red: "text-rose-600" };
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={cx("mt-2 text-2xl font-bold", tones[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
};
