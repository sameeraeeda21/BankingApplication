import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { getErrorMessage } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({ customers: 0, accounts: 0, transactions: 0, branches: 0 });
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { loadDashboard(); }, []);

  async function loadDashboard() {
    try {
      setLoadingCounts(true);
      const responses = await Promise.all([
        api.get("/customers", { params: { size: 1 } }),
        api.get("/accounts",  { params: { size: 1 } }),
        api.get("/transactions", { params: { size: 1 } }),
        api.get("/branches",  { params: { size: 1 } }),
      ]);
      setCounts({
        customers:    responses[0].data.totalElements || 0,
        accounts:     responses[1].data.totalElements || 0,
        transactions: responses[2].data.totalElements || 0,
        branches:     responses[3].data.totalElements || 0,
      });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoadingCounts(false);
    }
  }

  const statCards = [
    { label: "Total Customers",    value: counts.customers,    icon: "👥", color: "blue"   },
    { label: "Total Accounts",     value: counts.accounts,     icon: "🏦", color: "green"  },
    { label: "Total Transactions", value: counts.transactions, icon: "💸", color: "amber"  },
    { label: "Total Branches",     value: counts.branches,     icon: "🏢", color: "purple" },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Operations Dashboard</h1>
          <p className="page-subtitle">Welcome back — here's what's happening at NovaBank</p>
        </div>
      </div>

      {error && <div className="message error">⚠️ {error}</div>}

      {/* Stat Cards */}
      <div className="cards">
        {loadingCounts ? (
          [1,2,3,4].map(i => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-text" style={{ width: "60%" }} />
              <div className="skeleton skeleton-value" />
              <div className="skeleton skeleton-badge" />
            </div>
          ))
        ) : (
          statCards.map((s, i) => (
            <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="stat-card-top">
                <span className="stat-card-label">{s.label}</span>
                <span className={`stat-card-icon ${s.color}`}>{s.icon}</span>
              </div>
              <div className="stat-card-value">{s.value.toLocaleString()}</div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 28 }}>
        <div className="section-title">Quick Actions</div>
        <div className="quick-actions">
          <button className="quick-action-btn" onClick={() => navigate("/admin/customers")}>
            <span className="quick-action-icon" style={{ background: "rgba(37,99,235,0.1)", color: "var(--primary)" }}>👤</span>
            Create Customer
          </button>
          <button className="quick-action-btn" onClick={() => navigate("/admin/accounts")}>
            <span className="quick-action-icon" style={{ background: "rgba(16,185,129,0.1)", color: "var(--success)" }}>🏦</span>
            Create Account
          </button>
          <button className="quick-action-btn" onClick={() => navigate("/admin/transfers")}>
            <span className="quick-action-icon" style={{ background: "rgba(245,158,11,0.1)", color: "var(--warning)" }}>↔️</span>
            Transfer Funds
          </button>
          <button className="quick-action-btn" onClick={() => navigate("/admin/transactions")}>
            <span className="quick-action-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8B5CF6" }}>📋</span>
            View Transactions
          </button>
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;