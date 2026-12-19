import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { useCustomerAccount } from "../../utils/useCustomerAccount";
import { getErrorMessage } from "../../utils/helpers";
import { validateTransferAmount } from "../../utils/validators";

// Minimum balance required (configurable — change if your backend enforces a different floor)
const MINIMUM_BALANCE = 0;

function Transfer() {
  const { selectedAccount, loading, error: lookupError } = useCustomerAccount();
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liveBalance, setLiveBalance] = useState(null);

  // Fetch live balance whenever the selected account changes
  useEffect(() => {
    if (selectedAccount?.id) {
      api.get(`/accounts/${selectedAccount.id}/balance`)
        .then(r => setLiveBalance(r.data))
        .catch(() => setLiveBalance(null));
    }
  }, [selectedAccount]);

  // ── field-level validation ──────────────────────────────────────────────────
  function validateFields() {
    const errors = {};

    if (!toAccountId || String(toAccountId).trim() === "") {
      errors.toAccountId = "Destination account ID is required.";
    } else if (Number(toAccountId) < 1 || !Number.isInteger(Number(toAccountId))) {
      errors.toAccountId = "Enter a valid positive account ID.";
    } else if (String(selectedAccount?.id) === String(toAccountId)) {
      errors.toAccountId = "Cannot transfer to the same account.";
    }

    if (!amount || String(amount).trim() === "") {
      errors.amount = "Amount is required.";
    } else {
      const balanceToCheck = liveBalance !== null ? liveBalance : selectedAccount?.balance ?? Infinity;
      const amtError = validateTransferAmount(amount, balanceToCheck, MINIMUM_BALANCE);
      if (amtError) errors.amount = amtError;
    }

    return errors;
  }

  function handleFieldChange(field, setter) {
    return (e) => {
      setter(e.target.value);
      // Clear that field's error on change
      if (fieldErrors[field]) {
        setFieldErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
      }
      setError("");
    };
  }

  function handleReview(e) {
    e.preventDefault();
    setError("");
    if (!selectedAccount) { setError("Account not found."); return; }

    const errors = validateFields();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setShowConfirm(true);
  }

  async function confirmTransfer() {
    try {
      setSubmitting(true); setError("");
      const r = await api.post("/transfers", {
        fromAccountId: Number(selectedAccount.id),
        toAccountId: Number(toAccountId),
        amount: Number(amount),
      });
      setMessage(r.data);
      setSuccess(true);
      setShowConfirm(false);
      setToAccountId(""); setAmount("");
      // Refresh balance after transfer
      setLiveBalance(prev => prev !== null ? prev - Number(amount) : null);
    } catch (e) {
      setError(getErrorMessage(e));
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  }

  const currentBalance = liveBalance !== null ? liveBalance : selectedAccount?.balance ?? null;
  const parsedAmount = Number(amount);
  const remainingAfter = currentBalance !== null && parsedAmount > 0
    ? currentBalance - parsedAmount
    : null;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">↔️ Transfer Funds</h1>
          <p className="page-subtitle">Send money to another account securely</p>
        </div>
      </div>

      {loading && <div className="message">Loading account details...</div>}
      {!loading && lookupError && <div className="message error">⚠️ {lookupError}</div>}
      {error && <div className="message error">⚠️ {error}</div>}
      {!loading && !lookupError && !selectedAccount && (
        <div className="message error">No account found. Contact an administrator.</div>
      )}

      {success ? (
        <div className="surface" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Transfer Successful!</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>{message}</p>
          <button onClick={() => { setSuccess(false); setMessage(""); }}>Make Another Transfer</button>
        </div>
      ) : selectedAccount ? (
        <div className="surface" style={{ maxWidth: 520 }}>
          <div className="surface-title" style={{ marginBottom: 20 }}>Transfer Details</div>

          {/* FROM account info */}
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "14px 18px", marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>FROM</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{selectedAccount.accountNo}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Account ID: #{selectedAccount.id}</div>
            {currentBalance !== null && (
              <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>AVAILABLE BALANCE:</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: "var(--success)" }}>
                  ₹{Number(currentBalance).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleReview} noValidate>
            {/* To Account ID */}
            <div className="form-group">
              <label>To Account ID</label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter destination account ID"
                value={toAccountId}
                onChange={handleFieldChange("toAccountId", setToAccountId)}
                style={fieldErrors.toAccountId ? { borderColor: "var(--danger)" } : {}}
              />
              {fieldErrors.toAccountId && (
                <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>
                  ⚠ {fieldErrors.toAccountId}
                </span>
              )}
            </div>

            {/* Amount */}
            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={handleFieldChange("amount", setAmount)}
                style={fieldErrors.amount ? { borderColor: "var(--danger)" } : {}}
              />
              {fieldErrors.amount && (
                <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>
                  ⚠ {fieldErrors.amount}
                </span>
              )}
              {/* Live balance preview */}
              {!fieldErrors.amount && remainingAfter !== null && parsedAmount > 0 && (
                <span style={{ fontSize: 12, marginTop: 4, display: "block", color: remainingAfter < 0 ? "var(--danger)" : "var(--text-muted)" }}>
                  Balance after transfer: ₹{remainingAfter.toFixed(2)}
                </span>
              )}
            </div>

            <button type="submit" style={{ width: "100%", justifyContent: "center" }}>
              Review Transfer →
            </button>
          </form>
        </div>
      ) : null}

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 className="modal-title">Confirm Transfer</h2>
            </div>
            <div style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: 20, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>From</span>
                <span style={{ fontWeight: 700 }}>{selectedAccount?.accountNo}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>To Account ID</span>
                <span style={{ fontWeight: 700 }}>#{toAccountId}</span>
              </div>
              {currentBalance !== null && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Balance After</span>
                  <span style={{ fontWeight: 600, color: "var(--text-muted)" }}>
                    ₹{(currentBalance - Number(amount)).toFixed(2)}
                  </span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Amount</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: "var(--primary)" }}>₹{Number(amount).toFixed(2)}</span>
              </div>
            </div>
            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowConfirm(false)}>← Back</button>
              <button onClick={confirmTransfer} disabled={submitting}>
                {submitting ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transfer;
