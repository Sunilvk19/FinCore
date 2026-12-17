import { useState } from "react";
import { Alert, Badge, Card, EmptyState, Modal, PageHeader, PageLoader, Pagination } from "../../components/ui";
import { useFetch } from "../../hooks/useFetch";
import { getAllCustomers } from "../../services/customerService";
import { getErrorMessage, getStatus } from "../../utils/errors";
import { formatDate } from "../../utils/format";

const statusTone = { ACTIVE: "green", SUSPENDED: "amber", CLOSED: "red" };

const AdminCustomers = () => {
  const [pageNo, setPageNo] = useState(0);
  const [selected, setSelected] = useState(null);
  const { data: page, error, loading } = useFetch(() => getAllCustomers({ page: pageNo, size: 10 }), [pageNo]);
  const rows = page?.content ?? [];

  return (
    <>
      <PageHeader title="Customers" subtitle="All registered customer profiles." />
      <Card className="overflow-hidden">
        {error ? (
          <div className="p-4">
            <Alert>
              {getStatus(error) === 403
                ? "Access denied. The customer-service must map the JWT 'role' claim to ROLE_ADMIN."
                : getErrorMessage(error, "Could not load customers.")}
            </Alert>
          </div>
        ) : loading && !page ? (
          <PageLoader />
        ) : rows.length === 0 ? (
          <EmptyState title="No customers yet" />
        ) : (
          <div className={loading ? "opacity-60" : ""}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((c) => (
                    <tr key={c.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setSelected(c)}>
                      <td className="px-4 py-3 text-slate-500">#{c.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{c.firstName} {c.lastName}</td>
                      <td className="px-4 py-3 text-slate-600">{c.phoneNumber || "—"}</td>
                      <td className="px-4 py-3"><Badge tone={statusTone[c.status] ?? "slate"}>{c.status}</Badge></td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} onChange={setPageNo} />
          </div>
        )}
      </Card>

      {selected && (
        <Modal title={`${selected.firstName} ${selected.lastName}`} onClose={() => setSelected(null)}>
          <dl className="grid grid-cols-3 gap-y-3 text-sm">
            {[
              ["Customer ID", selected.id],
              ["Phone", selected.phoneNumber],
              ["Date of birth", selected.dateOfBirth && formatDate(selected.dateOfBirth)],
              ["Address", selected.address],
              ["Currency", selected.preferredCurrency],
              ["Time zone", selected.timeZone],
              ["Status", selected.status],
              ["Created", formatDate(selected.createdAt)],
              ["Updated", formatDate(selected.updatedAt)],
            ].map(([k, v]) => (
              <div key={k} className="col-span-3 grid grid-cols-3 gap-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="col-span-2 font-medium text-slate-800">{v || "—"}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  );
};

export default AdminCustomers;
