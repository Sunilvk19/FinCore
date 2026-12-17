import { useState } from "react";
import { Alert, Button, Field, Input, Select } from "../../components/ui";
import { createTransaction, updateTransaction } from "../../services/expenseService";
import { CATEGORIES, CURRENCIES, DEFAULT_CURRENCY, PAYMENT_METHODS, TRANSACTION_TYPES } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { normalizeCategory, titleCase, todayISO } from "../../utils/format";

const initialState = (tx, currency) => ({
  type: tx?.type ?? "EXPENSE",
  amount: tx?.amount ?? "",
  category: tx?.category ?? "",
  description: tx?.description ?? "",
  transactionDate: tx?.transactionDate ?? todayISO(),
  paymentMethod: tx?.paymentMethod ?? "UPI",
  currencyCode: tx?.currencyCode ?? currency ?? DEFAULT_CURRENCY,
});

const TransactionForm = ({ transaction, currency, onSaved, onCancel }) => {
  const [form, setForm] = useState(() => initialState(transaction, currency));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = !!transaction;

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!(amount >= 0.01)) return setError("Amount must be greater than zero.");
    if (!normalizeCategory(form.category)) return setError("Category is required.");

    // Matches ExpenseRequest on the backend.
    const payload = {
      type: form.type,
      amount,
      category: normalizeCategory(form.category),
      description: form.description.trim() || null,
      transactionDate: form.transactionDate,
      paymentMethod: form.paymentMethod,
      currencyCode: form.currencyCode,
    };

    setSaving(true);
    try {
      if (editing) await updateTransaction(transaction.id, payload);
      else await createTransaction(payload);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "Could not save the transaction."));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Alert>{error}</Alert>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
        {TRANSACTION_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setForm((f) => ({ ...f, type: t }))}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              form.type === t ? (t === "INCOME" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white") : "text-slate-600"
            }`}
          >
            {titleCase(t)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Field label="Amount">
            <Input type="number" name="amount" value={form.amount} onChange={onChange} min="0.01" step="0.01" placeholder="0.00" required autoFocus />
          </Field>
        </div>
        <Field label="Currency">
          <Select name="currencyCode" value={form.currencyCode} onChange={onChange}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" hint="Pick one or type your own">
          <Input name="category" value={form.category} onChange={onChange} list="tx-categories" placeholder="e.g. FOOD" required />
          <datalist id="tx-categories">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Date">
          <Input type="date" name="transactionDate" value={form.transactionDate} onChange={onChange} required />
        </Field>
      </div>

      <Field label="Payment method">
        <Select name="paymentMethod" value={form.paymentMethod} onChange={onChange}>
          {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{titleCase(m)}</option>)}
        </Select>
      </Field>

      <Field label="Description (optional)">
        <Input name="description" value={form.description} onChange={onChange} maxLength={255} placeholder="What was this for?" />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>{editing ? "Save changes" : "Add transaction"}</Button>
      </div>
    </form>
  );
};

export default TransactionForm;
