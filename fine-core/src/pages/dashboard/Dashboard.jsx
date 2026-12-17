import { Link } from "react-router-dom";
import { Alert, Badge, Card, EmptyState, PageHeader, PageLoader, ProgressBar, StatCard } from "../../components/ui";
import { useFetch } from "../../hooks/useFetch";
import { useProfile } from "../../hooks/useProfile";
import { getTransactions } from "../../services/expenseService";
import { getErrorMessage } from "../../utils/errors";
import { formatDate, formatMoney, monthRange, titleCase } from "../../utils/format";
import { budgetState, loadBudgetsWithSpending } from "../../utils/budgetHelpers";

const summarize = (transactions) => {
  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === "INCOME") income += amount;
    else {
      expense += amount;
      byCategory[tx.category] = (byCategory[tx.category] ?? 0) + amount;
    }
  }
  const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return { income, expense, balance: income - expense, categories };
};

const Dashboard = () => {
  const { profile } = useProfile();
  const currency = profile?.preferredCurrency ?? "INR";
  const range = monthRange();
  const monthLabel = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  // expense-service has no aggregate endpoint, so totals are computed from this month's transactions.
  const tx = useFetch(() => getTransactions({ ...range, size: 500, sort: "transactionDate,desc" }), [range.startDate]);
  const budgets = useFetch(loadBudgetsWithSpending, []);

  const transactions = tx.data?.content ?? [];
  const { income, expense, balance, categories } = summarize(transactions);
  const activeBudgets = (budgets.data ?? []).filter((b) => budgetState(b).label === "Active").slice(0, 4);
  const truncated = tx.data && tx.data.totalElements > transactions.length;

  return (
    <>
      <PageHeader title={`Hello, ${profile?.firstName ?? "there"} 👋`} subtitle={`Here's your money at a glance for ${monthLabel}.`} />

      {tx.error && <Alert>{getErrorMessage(tx.error, "Could not load your transactions.")}</Alert>}
      {truncated && <Alert type="warning">Showing totals for the first {transactions.length} of {tx.data.totalElements} transactions this month.</Alert>}

      {tx.loading && !tx.data ? (
        <PageLoader />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Income" value={formatMoney(income, currency)} tone="green" hint="This month" />
            <StatCard label="Expenses" value={formatMoney(expense, currency)} tone="red" hint="This month" />
            <StatCard label="Balance" value={formatMoney(balance, currency)} tone={balance >= 0 ? "green" : "red"} hint="Income − expenses" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Spending by category</h2>
              {categories.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No expenses recorded this month.</p>
              ) : (
                <ul className="space-y-3">
                  {categories.map(([name, total]) => (
                    <li key={name}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-slate-700">{titleCase(name)}</span>
                        <span className="font-medium text-slate-900">{formatMoney(total, currency)}</span>
                      </div>
                      <ProgressBar value={total} max={expense} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">Active budgets</h2>
                <Link to="/budgets" className="text-sm font-semibold text-emerald-600 hover:underline">Manage</Link>
              </div>
              {budgets.error ? (
                <Alert type="warning">Budgets are unavailable right now.</Alert>
              ) : budgets.loading && !budgets.data ? (
                <PageLoader />
              ) : activeBudgets.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No active budgets. <Link to="/budgets" className="font-semibold text-emerald-600">Create one</Link></p>
              ) : (
                <ul className="space-y-4">
                  {activeBudgets.map((b) => (
                    <li key={b.id}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-slate-700">{b.name}</span>
                        <span className="text-slate-500">
                          {b.spent === null ? "—" : formatMoney(b.spent, b.currencyCode)} / {formatMoney(b.amountLimit, b.currencyCode)}
                        </span>
                      </div>
                      <ProgressBar value={b.spent ?? 0} max={Number(b.amountLimit)} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card>
            <div className="flex items-center justify-between p-5 pb-3">
              <h2 className="font-semibold text-slate-900">Recent transactions</h2>
              <Link to="/transactions" className="text-sm font-semibold text-emerald-600 hover:underline">View all</Link>
            </div>
            {transactions.length === 0 ? (
              <EmptyState title="Nothing yet this month" message="Add a transaction to see it here." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {transactions.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{t.description || titleCase(t.category)}</p>
                      <p className="text-xs text-slate-400">{formatDate(t.transactionDate)} · <Badge tone={t.type === "INCOME" ? "green" : "slate"}>{titleCase(t.category)}</Badge></p>
                    </div>
                    <span className={`whitespace-nowrap text-sm font-semibold ${t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                      {t.type === "INCOME" ? "+" : "−"}{formatMoney(t.amount, t.currencyCode)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
};

export default Dashboard;
