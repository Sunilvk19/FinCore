import { useState } from "react";
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, Field, Input, Modal, PageHeader, PageLoader, Pagination, Select } from "../../components/ui";
import { useFetch } from "../../hooks/useFetch";
import { useProfile } from "../../hooks/useProfile";
import { deleteTransaction, getTransactions } from "../../services/expenseService";
import { CATEGORIES, TRANSACTION_TYPES } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { formatDate, formatMoney, normalizeCategory, titleCase } from "../../utils/format";
import TransactionForm from "./TransactionForm";

const EMPTY_FILTERS = { type: "", category: "", startDate: "", endDate: "" };

const Transactions = () => {
  const { profile } = useProfile();
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [pageNo, setPageNo] = useState(0);
  const [editor, setEditor] = useState(null); // null | { transaction? }
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const { data: page, error, loading, reload } = useFetch(
    () => getTransactions({ ...filters, page: pageNo, size: 10 }),
    [filters, pageNo],
  );

  const dateIncomplete = (!!draft.startDate) !== (!!draft.endDate);
  const dateInvalid = draft.startDate && draft.endDate && draft.startDate > draft.endDate;

  const applyFilters = (e) => {
    e.preventDefault();
    if (dateInvalid) return;
    setPageNo(0);
    setFilters({ ...draft, category: normalizeCategory(draft.category) });
  };

  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPageNo(0);
  };

  const onSaved = () => {
    const wasEdit = !!editor?.transaction;
    setEditor(null);
    setNotice({ type: "success", text: wasEdit ? "Transaction updated." : "Transaction added." });
    reload();
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteTransaction(toDelete.id);
      setNotice({ type: "success", text: "Transaction deleted." });
      // If we removed the last row of a later page, step back one page.
      if (page?.content.length === 1 && pageNo > 0) setPageNo(pageNo - 1);
      else reload();
    } catch (err) {
      setNotice({ type: "error", text: getErrorMessage(err, "Could not delete the transaction.") });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const rows = page?.content ?? [];

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Every income and expense in one place."
        action={<Button onClick={() => setEditor({})}>+ Add transaction</Button>}
      />

      <div className="space-y-4">
        <Alert type={notice.type || "info"} onClose={() => setNotice({ type: "", text: "" })}>{notice.text}</Alert>

        <Card className="p-4">
          <form onSubmit={applyFilters} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Type">
              <Select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>
                <option value="">All</option>
                {TRANSACTION_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
              </Select>
            </Field>
            <Field label="Category">
              <Select value={draft.category} onChange={(e) => setDraft({...draft, category: e.target.value})}>
                <option value="">All Categories</option>
                {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {titleCase(category)}
                    </option>
                ))}
              </Select>
            </Field>
            <Field label="From"><Input type="date" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} /></Field>
            <Field label="To"><Input type="date" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} /></Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={!!dateInvalid} className="flex-1">Apply</Button>
              <Button type="button" variant="secondary" onClick={resetFilters}>Reset</Button>
            </div>
          </form>
          {dateIncomplete && <p className="mt-2 text-xs text-amber-600">Select both a start and an end date to filter by date.</p>}
          {dateInvalid && <p className="mt-2 text-xs text-rose-600">Start date cannot be after end date.</p>}
        </Card>

        <Card className="overflow-hidden">
          {error ? (
            <div className="p-4"><Alert>{getErrorMessage(error, "Could not load transactions.")}</Alert></div>
          ) : loading && !page ? (
            <PageLoader />
          ) : rows.length === 0 ? (
            <EmptyState
              title="No transactions found"
              message="Add your first transaction or adjust the filters."
              action={<Button onClick={() => setEditor({})}>+ Add transaction</Button>}
            />
          ) : (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(tx.transactionDate)}</td>
                        <td className="px-4 py-3"><Badge tone={tx.type === "INCOME" ? "green" : "slate"}>{titleCase(tx.category)}</Badge></td>
                        <td className="max-w-64 truncate px-4 py-3 text-slate-600">{tx.description || "—"}</td>
                        <td className="px-4 py-3 text-slate-500">{tx.paymentMethod ? titleCase(tx.paymentMethod) : "—"}</td>
                        <td className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${tx.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                          {tx.type === "INCOME" ? "+" : "−"}{formatMoney(tx.amount, tx.currencyCode)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <button className="mr-3 font-semibold text-sky-600 hover:underline" onClick={() => setEditor({ transaction: tx })}>Edit</button>
                          <button className="font-semibold text-rose-600 hover:underline" onClick={() => setToDelete(tx)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} onChange={setPageNo} />
            </div>
          )}
        </Card>
      </div>

      {editor && (
        <Modal title={editor.transaction ? "Edit transaction" : "Add transaction"} onClose={() => setEditor(null)}>
          <TransactionForm transaction={editor.transaction} currency={profile?.preferredCurrency} onSaved={onSaved} onCancel={() => setEditor(null)} />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete transaction?"
          message={`This will permanently delete the ${formatMoney(toDelete.amount, toDelete.currencyCode)} ${titleCase(toDelete.category)} transaction.`}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
};

export default Transactions;
