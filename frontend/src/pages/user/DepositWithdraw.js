import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { useCustomerAccount } from "../../utils/useCustomerAccount";
import { formatMoney, getErrorMessage } from "../../utils/helpers";
import { validateWithdrawAmount, validatePositiveAmount } from "../../utils/validators";

const MINIMUM_BALANCE = 0;

function DepositWithdraw() {
  const { selectedAccount, loading, error: lookupError } = useCustomerAccount();
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("deposit");
  const [balance, setBalance] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [amountError, setAmountError] = useState("");

  useEffect(() => {
    if (selectedAccount?.id) checkBalance(selectedAccount.id);
  }, [selectedAccount]);

  // Re-validate amount live when switching type or changing amount
  useEffect(() => {
    if (!amount) { setAmountError(""); return; }
    if (type === "withdraw" && balance !== null) {
      const err = validateWithdrawAmount(amount, balance, MINIMUM_BALANCE);
      setAmountError(err);
    } else {
      setAmountError(validatePositiveAmount(amount) ? "" : "Amount must be greater than 0.");
    }
  }, [amount, type, balance]);

  async function runOperation(e) {
    e.preventDefault();
    setError(""); setMessage("");
    if (!selectedAccount) { setError("Account not found."); return; }

    // Final guard before submit
    if (!validatePositiveAmount(amount)) {
      setAmountError("Amount must be greater than 0.");
      return;
    }
    if (type === "withdraw" && balance !== null) {
      const err = validateWithdrawAmount(amount, balance, MINIMUM_BALANCE);
      if (err) { setAmountError(err); return; }
    }

    try {
      const r = await api.post(`/accounts/${selectedAccount.id}/${type}`, null, {
        params: { amount: Number(amount) },
      });
      setMessage(r.data);
      setAmount("");
      checkBalance(selectedAccount.id);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  async function checkBalance(id) {
    try { const r = await api.get(`/accounts/${id}/balance`); setBalance(r.data); }
    catch { setBalance(null); }
  }

  const parsedAmount = Number(amount);
  const previewBalance = balance !== null && parsedAmount > 0
    ? type === "deposit" ? balance + parsedAmount : balance - parsedAmount
    : null;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">💳 Deposit / Withdraw</h1>
          <p className="page-subtitle">Manage funds on your account</p>
        </div>
      </div>

      {loading && <div className="message">Loading account details...</div>}
      {!loading && lookupError && <div className="message error">⚠️ {lookupError}</div>}
      {error && <div className="message error">⚠️ {error}</div>}
      {message && <div className="message success">✓ {message}</div>}
      {!loading && !lookupError && !selectedAccount && (
        <div className="message error">No account found. Contact an administrator.</div>
      )}

      {selectedAccount && (
        <div className="form-row">
          <div className="surface" style={{ marginBottom: 0 }}>
            <div className="surface-title" style={{ marginBottom: 20 }}>Make a Transaction</div>
            <div className="hint">Account: <strong>{selectedAccount.accountNo}</strong> (ID: {selectedAccount.id})</div>

            {balance !== null && (
              <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "var(--radius-sm)", padding: "14px 18px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>CURRENT BALANCE</span>
                <span style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{formatMoney(balance)}</span>
              </div>
            )}

            <form onSubmit={runOperation} noValidate>
              <div className="form-group">
                <label>Transaction Type</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {["deposit", "withdraw"].map(t => (
                    <button key={t} type="button" onClick={() => { setType(t); setAmountError(""); }}
                      style={{
                        flex: 1, justifyContent: "center",
                        background: type === t ? (t === "deposit" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.1)") : "var(--surface2)",
                        color: type === t ? (t === "deposit" ? "var(--success)" : "var(--danger)") : "var(--text-muted)",
                        border: `2px solid ${type === t ? (t === "deposit" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)") : "var(--border)"}`,
                        boxShadow: "none", textTransform: "capitalize", fontWeight: 600,
                      }}>
                      {t === "deposit" ? "⬆️" : "⬇️"} {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  style={amountError ? { borderColor: "var(--danger)" } : {}}
                />
                {amountError && (
                  <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>
                    ⚠ {amountError}
                  </span>
                )}
                {/* Live preview */}
                {!amountError && previewBalance !== null && parsedAmount > 0 && (
                  <span style={{ fontSize: 12, marginTop: 4, display: "block", color: "var(--text-muted)" }}>
                    Balance after {type}: ₹{previewBalance.toFixed(2)}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={!!amountError}
                style={{
                  width: "100%", justifyContent: "center",
                  background: type === "deposit"
                    ? "linear-gradient(135deg, var(--success), #34D399)"
                    : "linear-gradient(135deg, var(--danger), #F87171)",
                  opacity: amountError ? 0.6 : 1,
                }}
              >
                {type === "deposit" ? "⬆️ Deposit" : "⬇️ Withdraw"}
              </button>
            </form>
          </div>

          <div className="surface" style={{ marginBottom: 0 }}>
            <div className="surface-title" style={{ marginBottom: 20 }}>Account Summary</div>
            <div className="details-box" style={{ background: "var(--surface2)", border: "none", boxShadow: "none", marginBottom: 0 }}>
              <p><b>Account Number:</b> {selectedAccount.accountNo}</p>
              <p><b>Account ID:</b> #{selectedAccount.id}</p>
              <p><b>Branch ID:</b> #{selectedAccount.branchId}</p>
              <p><b>Status:</b> <span className={selectedAccount.active ? "active" : "inactive"}>{selectedAccount.active ? "Active" : "Inactive"}</span></p>
              {balance !== null && <p><b>Balance:</b> <span style={{ fontWeight: 700, color: "var(--success)" }}>{formatMoney(balance)}</span></p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DepositWithdraw;
