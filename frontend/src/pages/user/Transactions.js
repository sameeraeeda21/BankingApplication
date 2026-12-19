import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { useCustomerAccount } from "../../utils/useCustomerAccount";
import { formatMoney, getErrorMessage, getList } from "../../utils/helpers";

function Transactions() {
  const { selectedAccount, loading, error: lookupError } = useCustomerAccount();
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [txLoading, setTxLoading] = useState(false);

  useEffect(() => {
    if (selectedAccount?.id) loadTransactions(selectedAccount.id);
  }, [selectedAccount]);

  async function loadTransactions(id) {
    try { setTxLoading(true); const r = await api.get(`/transactions/account/${id}`, { params: { size: 100 } }); setTransactions(getList(r)); setError(""); }
    catch (e) { setTransactions([]); setError(getErrorMessage(e)); }
    finally { setTxLoading(false); }
  }

  function exportCSV() {
    const headers = ["ID","Amount","Type","Date","From","To","Location"];
    const rows = transactions.map(t => [t.id, t.amount, t.type, t.timestamp ? new Date(t.timestamp).toLocaleString() : "", t.fromAccountId || "", t.toAccountId || "", t.location || ""]);
    // quote every value: the date contains a comma
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-transactions.csv"; a.click();
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">📋 My Transactions</h1>
          <p className="page-subtitle">Full transaction history for your account</p>
        </div>
        <div className="page-header-actions">
          {transactions.length > 0 && <button className="secondary" onClick={exportCSV}>⬇️ Export CSV</button>}
        </div>
      </div>

      {loading && <div className="message">Loading account details...</div>}
      {!loading && lookupError && <div className="message error">⚠️ {lookupError}</div>}
      {error && <div className="message error">⚠️ {error}</div>}
      {!loading && !lookupError && !selectedAccount && <div className="message error">No account found. Contact an administrator.</div>}

      {selectedAccount && (
        <div className="table-container">
          <table>
            <thead>
              <tr><th>ID</th><th>Amount</th><th>Type</th><th>Date</th><th>From</th><th>To</th><th>Location</th></tr>
            </thead>
            <tbody>
              {txLoading ? (
                <tr><td colSpan="7" style={{ textAlign: "center", padding: 40 }}>Loading transactions...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No transactions yet</td></tr>
              ) : transactions.map(t => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600, color: "var(--primary)" }}>#{t.id}</td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(t.amount)}</td>
                  <td>
                    <span className={`badge ${t.type === "CREDIT" ? "badge-green" : t.type === "DEBIT" ? "badge-red" : "badge-blue"}`}>
                      {t.type === "CREDIT" ? "▲" : t.type === "DEBIT" ? "▼" : "↔"} {t.type}
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{t.timestamp ? new Date(t.timestamp).toLocaleString() : "—"}</td>
                  <td>{t.fromAccountId ? `#${t.fromAccountId}` : "—"}</td>
                  <td>{t.toAccountId ? `#${t.toAccountId}` : "—"}</td>
                  <td style={{ color: "var(--text-muted)" }}>{t.location || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Transactions;
