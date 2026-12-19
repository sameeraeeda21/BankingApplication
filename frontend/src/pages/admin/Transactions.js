import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { formatMoney, getErrorMessage, getList } from "../../utils/helpers";

function typeClass(type) {
  if (!type) return "";
  const t = type.toUpperCase();
  if (t === "CREDIT") return "type-credit";
  if (t === "DEBIT")  return "type-debit";
  return "type-transfer";
}

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchType, setSearchType] = useState("all");
  const [accountId, setAccountId] = useState("");
  const [transactionType, setTransactionType] = useState("CREDIT");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadTransactions(page); }, [page]);

  async function loadTransactions(p = 0) {
    try { setLoading(true); const r = await api.get("/transactions", { params: { page: p, size: 10 } }); setTransactions(r.data.content || []); setTotalPages(r.data.totalPages || 0); }
    catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }

  async function searchTransactions(e) {
    e.preventDefault(); setLoading(true);
    try {
      let r;
      if (searchType === "account") r = await api.get(`/transactions/account/${accountId}`, { params: { size: 100 } }), setTransactions(getList(r));
      else if (searchType === "type") r = await api.get("/transactions/type", { params: { type: transactionType } }), setTransactions(r.data);
      else if (searchType === "date") r = await api.get("/transactions/date-range", { params: { start: startDate, end: endDate } }), setTransactions(r.data);
      else { loadTransactions(); return; }
      setError("");
    } catch (e) { setTransactions([]); setError(getErrorMessage(e)); } finally { setLoading(false); }
  }

  

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">💸 Transactions</h1>
          <p className="page-subtitle">Full audit trail of all banking transactions</p>
        </div>
        
      </div>

      {error && <div className="message error">⚠️ {error}</div>}

      <div className="surface" style={{ marginBottom: 16 }}>
        <div className="surface-title" style={{ marginBottom: 14 }}>Search & Filter</div>
        <form onSubmit={searchTransactions}>
          <div className="search-bar">
            <select value={searchType} onChange={e => setSearchType(e.target.value)} style={{ flex: "0 0 180px" }}>
              <option value="all">All Transactions</option>
              <option value="account">By Account</option>
              <option value="type">By Type</option>
              <option value="date">Date Range</option>
            </select>
            {searchType === "account" && 
            <input type="number" min="1" placeholder="Account ID" value={accountId} onChange={e => setAccountId(e.target.value)} required />}
            {searchType === "type" && (
              <select value={transactionType} onChange={e => setTransactionType(e.target.value)}>
                <option value="CREDIT">CREDIT</option>
                <option value="DEBIT">DEBIT</option>
                <option value="TRANSFER">TRANSFER</option>
              </select>
            )}
            {searchType === "date" && <>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </>}
            <button type="submit" style={{ flexShrink: 0 }}>🔍 Search</button>
            <button type="button" className="secondary" onClick={() => { setSearchType("all"); loadTransactions(0); }} style={{ flexShrink: 0 }}>Reset</button>
          </div>
        </form>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>ID</th><th>Amount</th><th>Type</th><th>Date</th><th>From</th><th>To</th><th>Location</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No transactions found</td></tr>
            ) : transactions.map(t => (
              <tr key={t.id}>
                <td style={{ fontWeight: 600, color: "var(--primary)" }}>#{t.id}</td>
                <td style={{ fontWeight: 700 }}>{formatMoney(t.amount)}</td>
                <td><span className={`badge ${t.type === "CREDIT" ? "badge-green" : t.type === "DEBIT" ? "badge-red" : "badge-blue"}`}>{t.type}</span></td>
                <td style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{t.timestamp ? new Date(t.timestamp).toLocaleString() : "—"}</td>
                <td>{t.fromAccountId ? `#${t.fromAccountId}` : "—"}</td>
                <td>{t.toAccountId ? `#${t.toAccountId}` : "—"}</td>
                <td style={{ color: "var(--text-muted)" }}>{t.location || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button>
          <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
          <button className="secondary" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      </div>
    </div>
  );
}

export default Transactions;
