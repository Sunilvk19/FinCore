const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-emerald-50 via-white to-sky-50 p-4">
    <div className="w-full max-w-md">
      <div className="mb-6 flex items-center justify-center gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white">₹</span>
        <span className="text-2xl font-bold tracking-tight text-slate-900">FinCore</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-emerald-900/5">
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
      <p className="mt-5 text-center text-sm text-slate-500">{footer}</p>
    </div>
  </div>
);

export default AuthShell;
