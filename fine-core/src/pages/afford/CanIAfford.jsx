import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Badge, Button, Card, EmptyState, Field, Input, PageHeader, PageLoader, ProgressBar, Select } from "../../components/ui";
import { useFetch } from "../../hooks/useFetch";
import { checkAffordability } from "../../services/budgetService";
import { budgetState, loadBudgetsWithSpending } from "../../utils/budgetHelpers";
import { getErrorMessage } from "../../utils/errors";
import { formatDate, formatMoney, titleCase } from "../../utils/format";

const VERDICTS = {
  YES: { headline: "Yes, you can afford it", icon: "✅", alert: "success", tone: "green" },
  RISKY: { headline: "Possible, but risky", icon: "⚠️", alert: "warning", tone: "amber" },
  NO: { headline: "Not within this budget", icon: "⛔", alert: "error", tone: "red" },
  NO_BUDGET: { headline: "No budget to check against", icon: "ℹ️", alert: "info", tone: "slate" },
};

const ImpactCard = ({ impact }) => {
  const money = (v) => formatMoney(v, impact.currencyCode);
  const verdict = VERDICTS[impact.verdict] ?? VERDICTS.NO_BUDGET;
  const after = Number(impact.percentageUsedAfter);
  const over = Number(impact.remainingAfter) < 0;

  return (
    <Card className="space-y-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{impact.budgetName}</h3>
        <Badge tone={verdict.tone}>{impact.verdict}</Badge>
      </div>

      <ProgressBar value={Math.min(Math.max(after, 0), 100)} max={100} />

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <dt className="text-slate-500">Left now</dt>
        <dd className="text-right font-medium text-slate-900">{money(impact.remainingBefore)}</dd>

        <dt className="text-slate-500">Left after purchase</dt>
        <dd className={`text-right font-medium ${over ? "text-rose-600" : "text-slate-900"}`}>
          {over ? `−${money(Math.abs(Number(impact.remainingAfter)))}` : money(impact.remainingAfter)}
        </dd>

        <dt className="text-slate-500">Budget used after</dt>
        <dd className="text-right font-medium text-slate-900">{after.toFixed(1)}%</dd>

        {!over && (
          <>
            <dt className="text-slate-500">Safe to spend after</dt>
            <dd className="text-right font-medium text-slate-900">
              {money(impact.safeDailySpendAfter)}/day
            </dd>
          </>
        )}

        {impact.projectedExhaustionDateAfter && (
          <>
            <dt className="text-slate-500">Runs out around</dt>
            <dd className="text-right font-medium text-amber-700">{formatDate(impact.projectedExhaustionDateAfter)}</dd>
          </>
        )}
      </dl>
    </Card>
  );
};

const CanIAfford = () => {
  const budgets = useFetch(loadBudgetsWithSpending, []);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // The check only means something for categories that have an active budget.
  const categories = useMemo(() => {
    const active = (budgets.data ?? []).filter((b) => budgetState(b).label === "Active");
    return [...new Set(active.map((b) => String(b.category).trim().toUpperCase()))];
  }, [budgets.data]);

  const selected = category || categories[0] || "";

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const value = Number(amount);
    if (!(value > 0)) {
      setError("Enter an amount greater than zero.");
      return;
    }

    setChecking(true);
    try {
      setResult(await checkAffordability({ amount: value, category: selected }));
    } catch (err) {
      setError(getErrorMessage(err, "Could not check this purchase."));
    } finally {
      setChecking(false);
    }
  };

  const verdict = result && (VERDICTS[result.verdict] ?? VERDICTS.NO_BUDGET);

  return (
    <>
      <PageHeader
        title="Can I afford this?"
        subtitle="Test a planned purchase against your active budgets before you spend."
      />

      {budgets.error ? (
        <Alert>{getErrorMessage(budgets.error, "Could not load your budgets.")}</Alert>
      ) : budgets.loading && !budgets.data ? (
        <PageLoader />
      ) : categories.length === 0 ? (
        <Card>
          <EmptyState
            title="No active budgets"
            message="Create a budget for a category first. The check compares a purchase with what you have left in it."
            action={
              <Link to="/budgets" className="text-sm font-semibold text-emerald-600 hover:underline">
                Go to budgets
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="p-5">
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <Field label="Planned purchase amount">
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="e.g. 18000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </Field>

              <Field label="Category" hint="Only categories with an active budget are listed.">
                <Select value={selected} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c} value={c}>{titleCase(c)}</option>
                  ))}
                </Select>
              </Field>

              <Button type="submit" loading={checking}>Check</Button>
            </form>
          </Card>

          {error && <Alert onClose={() => setError("")}>{error}</Alert>}

          {result && (
            <div className="space-y-4">
              <Alert type={verdict.alert}>
                <p className="text-base font-semibold">{verdict.icon} {verdict.headline}</p>
                <p className="mt-1">{result.message}</p>
              </Alert>

              {result.impacts.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {result.impacts.map((impact) => (
                    <ImpactCard key={impact.budgetId} impact={impact} />
                  ))}
                </div>
              )}

              <p className="text-xs text-slate-400">
                Based on your spending so far this budget period. The purchase is treated as a one-time cost on top of
                your current daily pace.
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CanIAfford;
