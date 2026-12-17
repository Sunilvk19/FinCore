
import { useState } from "react";
import { Alert, Button, Field, Input, Select } from "../../components/ui";
import { createBudget, updateBudget } from "../../services/budgetService";
import { BUDGET_PERIODS, CATEGORIES, CURRENCIES, DEFAULT_CURRENCY,} from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { normalizeCategory, periodRange, titleCase } from "../../utils/format";

const initialState = (budget, currency) => ({
  name: budget?.name ?? "",
  category: budget?.category ?? "",
  amountLimit: budget?.amountLimit ?? "",
  period: budget?.period ?? "MONTHLY",
  currencyCode:
      budget?.currencyCode ?? currency ?? DEFAULT_CURRENCY,
  ...(budget
      ? {
        startDate: budget.startDate ?? "",
        endDate: budget.endDate ?? "",
      }
      : periodRange("MONTHLY")),
});

const BudgetForm = ({ budget, currency, onSaved, onCancel }) => {
  const [form, setForm] = useState(() => initialState(budget, currency));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const onPeriodChange = (e) => {
    const period = e.target.value;

    setForm((f) => ({
      ...f,
      period,
      ...(period === "CUSTOM" ? {} : periodRange(period)),
    }));

    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const amountLimit = Number(form.amountLimit);

    if (!Number.isFinite(amountLimit) || amountLimit <= 0) {
      setError("Budget amount must be greater than zero.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError("Start date and end date are required.");
      return;
    }

    if (form.startDate > form.endDate) {
      setError("Start date cannot be after end date.");
      return;
    }

    const category = normalizeCategory(form.category);

    if (!form.name.trim() || !category) {
      setError("Name and category are required.");
      return;
    }

    if (!form.currencyCode) {
      setError("Please select a currency.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      category,
      amountLimit,
      period: form.period,
      startDate: form.startDate,
      endDate: form.endDate,
      currencyCode: form.currencyCode.trim().toUpperCase(),
    };

    setSaving(true);

    try {
      if (budget) {
        await updateBudget(budget.id, payload);
      } else {
        await createBudget(payload);
      }

      await onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "Could not save the budget."));
    } finally {
      setSaving(false);
    }
  };

  return (
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert>{error}</Alert>

        <Field label="Budget name">
          <Input
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="e.g. Monthly groceries"
              required
              autoFocus
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
              label="Category"
              hint="Spending in this category counts toward the budget"
          >
            <Input
                name="category"
                value={form.category}
                onChange={onChange}
                list="budget-categories"
                placeholder="e.g. FOOD"
                required
            />
            <datalist id="budget-categories">
              {CATEGORIES.map((c) => (
                  <option key={c} value={c} />
              ))}
            </datalist>
          </Field>

          <Field label="Period">
            <Select
                name="period"
                value={form.period}
                onChange={onPeriodChange}
            >
              {BUDGET_PERIODS.map((p) => (
                  <option key={p} value={p}>
                    {titleCase(p)}
                  </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Field label="Limit">
              <Input
                  type="number"
                  name="amountLimit"
                  value={form.amountLimit}
                  onChange={onChange}
                  min="0.01"
                  step="0.01"
                  required
              />
            </Field>
          </div>

          <Field label="Currency">
            <Select
                name="currencyCode"
                value={form.currencyCode}
                onChange={onChange}
            >
              {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <Input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={onChange}
                required
            />
          </Field>

          <Field label="End date">
            <Input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={onChange}
                required
            />
          </Field>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
          >
            Cancel
          </Button>

          <Button type="submit" loading={saving}>
            {budget ? "Save changes" : "Create budget"}
          </Button>
        </div>
      </form>
  );
};

export default BudgetForm;
