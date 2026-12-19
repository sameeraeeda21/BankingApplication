import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { useCustomerAccount } from "../../utils/useCustomerAccount";
import { formatMoney, getErrorMessage } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";

function UserDashboard() {
  const { accounts, selectedAccount, setSelectedAccountId, loading, error: lookupError } = useCustomerAccount();
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedAccount?.id) loadBalance(selectedAccount.id);
  }, [selectedAccount]);

  async function loadBalance(id) {
    try { const r = await api.get(`/accounts/${id}/balance`); 
    setBalance(r.data); 
    setError(""); }
    catch (e) { 
      setBalance(null); 
      setError(getErrorMessage(e)); }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">My Dashboard</h1>
          <p className="page-subtitle">Welcome back — your financial overview</p>
        </div>
      </div>

      {loading && (
        <div className="cards">
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-text" style={{ width: "60%" }} />
              <div className="skeleton skeleton-value" />
            </div>
          ))}
        </div>
      )}

      {!loading && lookupError && <div className="message error">⚠️ {lookupError}</div>}
      {error && <div className="message error">⚠️ {error}</div>}

      {!loading && !lookupError && !selectedAccount && (
        <div className="message error">No account found. Please contact an administrator.</div>
      )}

      {accounts.length > 1 && (
        <div className="surface" style={{ padding: "16px 20px", marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8 }}>
            Select Account</label>
          <select style={{ width: "auto", minWidth: 220, background: "var(--input-bg)", border: "1.5px solid var(--input-border)", borderRadius: "var(--radius-sm)", padding: "10px 14px", fontSize: 14, color: "var(--text)", fontFamily: "inherit" }}
            value={selectedAccount?.id || ""}
            onChange={e => setSelectedAccountId(Number(e.target.value))}>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.accountNo}</option>)}
          </select>
        </div>
      )}

      {selectedAccount && (
        <>
          <div className="cards">
            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Account Number</span>
                <span className="stat-card-icon blue">💳</span>
              </div>
              <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, letterSpacing: 1, color: "var(--text)", marginBottom: 6 }}>{selectedAccount.accountNo}</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Current Balance</span>
                <span className="stat-card-icon green">💰</span>
              </div>
              <div className="stat-card-value" style={{ color: "var(--success)", fontSize: 22 }}>
                {formatMoney(balance)}</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Branch ID</span>
                <span className="stat-card-icon amber">🏢</span>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
                #{selectedAccount.branchId}</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Account Status</span>
                <span className="stat-card-icon green">✅</span>
              </div>
              <span className={`badge ${selectedAccount.active ? "badge-green" : "badge-red"}`} style={{ fontSize: 13, padding: "5px 14px" }}>
                {selectedAccount.active ? "● Active" : "● Inactive"}
              </span>
            </div>
          </div>

          <div style={{ marginBottom: 28 }}>
            <div className="section-title">Quick Actions</div>
            <div className="quick-actions">
              <button className="quick-action-btn" onClick={() => navigate("/user/deposit-withdraw")}>
                <span className="quick-action-icon" style={{ background: "rgba(37,99,235,0.1)", color: "var(--primary)" }}>💳</span>
                Deposit / Withdraw
              </button>
              <button className="quick-action-btn" onClick={() => navigate("/user/transfer")}>
                <span className="quick-action-icon" style={{ background: "rgba(16,185,129,0.1)", color: "var(--success)" }}>↔️</span>
                Transfer Funds
              </button>
              <button className="quick-action-btn" onClick={() => navigate("/user/transactions")}>
                <span className="quick-action-icon" style={{ background: "rgba(245,158,11,0.1)", color: "var(--warning)" }}>📋</span>
                View Transactions
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default UserDashboard;
