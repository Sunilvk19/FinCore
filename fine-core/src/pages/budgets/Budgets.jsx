
import { useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  PageLoader,
  ProgressBar,
} from "../../components/ui";

import { useFetch } from "../../hooks/useFetch";
import { useProfile } from "../../hooks/useProfile";
import { deleteBudget } from "../../services/budgetService";
import {
  budgetState,
  loadBudgetsWithSpending,
} from "../../utils/budgetHelpers";
import { getErrorMessage } from "../../utils/errors";
import { formatDate, formatMoney, titleCase } from "../../utils/format";
import BudgetForm from "./BudgetForm";
import ForecastLine from "./ForecastLine";

const Budgets = () => {
  const { profile } = useProfile();

  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const {
    data: budgets,
    error,
    loading,
    reload,
  } = useFetch(loadBudgetsWithSpending, []);

  const onSaved = () => {
    setNotice({
      type: "success",
      text: editor?.budget ? "Budget updated." : "Budget created.",
    });

    setEditor(null);
    reload();
  };

  const confirmDelete = async () => {
    setDeleting(true);

    try {
      await deleteBudget(toDelete.id);

      setNotice({
        type: "success",
        text: "Budget deleted.",
      });

      reload();
    } catch (err) {
      setNotice({
        type: "error",
        text: getErrorMessage(err, "Could not delete the budget."),
      });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
      <>
        <PageHeader
            title="Budgets"
            subtitle="Set spending limits and see how you're tracking."
            action={
              <Button onClick={() => setEditor({})}>
                + New budget
              </Button>
            }
        />

        <div className="space-y-4">
          <Alert
              type={notice.type || "info"}
              onClose={() => setNotice({ type: "", text: "" })}
          >
            {notice.text}
          </Alert>

          {error ? (
              <Alert>
                {getErrorMessage(error, "Could not load budgets.")}
              </Alert>
          ) : loading && !budgets ? (
              <PageLoader />
          ) : !budgets || budgets.length === 0 ? (
              <Card>
                <EmptyState
                    title="No budgets yet"
                    message="Create a budget for a category like Food or Transport to keep spending in check."
                    action={
                      <Button onClick={() => setEditor({})}>
                        + New budget
                      </Button>
                    }
                />
              </Card>
          ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {budgets.map((b) => {
                  const state = budgetState(b);

                  // Values returned by Budget Overview API
                  const spent =
                      b.totalSpent == null ? null : Number(b.totalSpent);

                  const remaining =
                      b.remainingAmount == null
                          ? null
                          : Number(b.remainingAmount);

                  const limit = Number(b.amountLimit);
                  const over = spent !== null && spent > limit;

                  const percentage =
                      b.percentageUsed != null
                          ? Number(b.percentageUsed)
                          : spent !== null && limit > 0
                              ? (spent / limit) * 100
                              : 0;

                  return (
                      <Card key={b.id} className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-slate-900">
                              {b.name}
                            </h3>

                            <p className="mt-0.5 text-xs text-slate-500">
                              {titleCase(b.category)} ·{" "}
                              {titleCase(b.period)} ·{" "}
                              {formatDate(b.startDate)} –{" "}
                              {formatDate(b.endDate)}
                            </p>
                          </div>

                          <Badge tone={state.tone}>
                            {state.label}
                          </Badge>
                        </div>

                        {spent === null || remaining === null ? (
                            <p className="text-sm text-amber-600">
                              Spending data unavailable right now.
                            </p>
                        ) : (
                            <div className="space-y-2">
                              <div className="flex items-baseline justify-between text-sm">
                        <span className="font-semibold text-slate-900">
                          {formatMoney(spent, b.currencyCode)}
                        </span>

                                <span className="text-slate-500">
                          of{" "}
                                  {formatMoney(limit, b.currencyCode)}
                        </span>
                              </div>

                              <ProgressBar
                                  value={Math.min(Math.max(percentage, 0), 100)}
                                  max={100}
                              />

                              <p
                                  className={`text-xs font-medium ${
                                      over
                                          ? "text-rose-600"
                                          : "text-slate-500"
                                  }`}
                              >
                                {remaining < 0
                                    ? `Over budget by ${formatMoney(
                                        Math.abs(remaining),
                                        b.currencyCode
                                    )}`
                                    : `${formatMoney(
                                        remaining,
                                        b.currencyCode
                                    )} remaining`}
                              </p>

                              <p className="text-xs text-slate-400">
                                {percentage.toFixed(2)}% of budget used
                              </p>

                              <ForecastLine budget={b} />
                            </div>
                        )}

                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-3 text-sm">
                          <button
                              className="font-semibold text-sky-600 hover:underline"
                              onClick={() => setEditor({ budget: b })}
                          >
                            Edit
                          </button>

                          <button
                              className="font-semibold text-rose-600 hover:underline"
                              onClick={() => setToDelete(b)}
                          >
                            Delete
                          </button>
                        </div>
                      </Card>
                  );
                })}
              </div>
          )}
        </div>

        {editor && (
            <Modal
                title={editor.budget ? "Edit budget" : "New budget"}
                onClose={() => setEditor(null)}
            >
              <BudgetForm
                  budget={editor.budget}
                  currency={profile?.preferredCurrency}
                  onSaved={onSaved}
                  onCancel={() => setEditor(null)}
              />
            </Modal>
        )}

        {toDelete && (
            <ConfirmDialog
                title="Delete budget?"
                message={`“${toDelete.name}” will be permanently removed. Your transactions are not affected.`}
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        )}
      </>
  );
};

export default Budgets;
