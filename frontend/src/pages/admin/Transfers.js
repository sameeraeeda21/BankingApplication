import React, { useState } from "react";
import api from "../../services/api";
import { getErrorMessage } from "../../utils/helpers";
import { validatePositiveAmount } from "../../utils/validators";

function Transfers() {
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  function clearFieldError(name) {
    if (fieldErrors[name]) setFieldErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
    setError("");
  }

  function validateFields() {
    const errors = {};
    if (!fromAccountId || Number(fromAccountId) < 1) errors.fromAccountId = "Valid From Account ID is required.";
    if (!toAccountId || Number(toAccountId) < 1) errors.toAccountId = "Valid To Account ID is required.";
    else if (String(fromAccountId) === String(toAccountId)) errors.toAccountId = "From and To accounts must be different.";
    if (!amount) errors.amount = "Amount is required.";
    else if (!validatePositiveAmount(amount)) errors.amount = "Amount must be greater than 0.";
    return errors;
  }

  function handleNext(e) {
    e.preventDefault(); setError("");
    const errors = validateFields();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setFieldErrors({});
    setShowConfirm(true);
  }

  async function confirmTransfer() {
    try {
      setLoading(true); setError("");
      const r = await api.post("/transfers", {
        fromAccountId: Number(fromAccountId),
        toAccountId: Number(toAccountId),
        amount: Number(amount),
      });
      setMessage(r.data); setSuccess(true); setShowConfirm(false);
      setFromAccountId(""); setToAccountId(""); setAmount("");
    } catch (e) {
      setError(getErrorMessage(e)); setShowConfirm(false);
    } finally { setLoading(false); }
  }

  function resetForm() { setSuccess(false); setMessage(""); setError(""); setFieldErrors({}); }

  const FieldError = ({ name }) => fieldErrors[name]
    ? <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>⚠ {fieldErrors[name]}</span>
    : null;
  const inputStyle = (name) => fieldErrors[name] ? { borderColor: "var(--danger)" } : {};

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">↔️ Transfers</h1>
          <p className="page-subtitle">Transfer funds between accounts securely</p>
        </div>
      </div>

      {error && <div className="message error">⚠️ {error}</div>}

      {success ? (
        <div className="surface" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Transfer Successful!</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>{message}</p>
          <button onClick={resetForm}>Make Another Transfer</button>
        </div>
      ) : (
        <div className="surface" style={{ maxWidth: 560 }}>
          <form onSubmit={handleNext} noValidate>
            <div className="form-group">
              <label>From Account ID</label>
              <input type="number" min="1" placeholder="e.g. 101" value={fromAccountId}
                onChange={e => { setFromAccountId(e.target.value); clearFieldError("fromAccountId"); }}
                style={inputStyle("fromAccountId")} />
              <FieldError name="fromAccountId" />
            </div>
            <div className="form-group">
              <label>To Account ID</label>
              <input type="number" min="1" placeholder="e.g. 202" value={toAccountId}
                onChange={e => { setToAccountId(e.target.value); clearFieldError("toAccountId"); }}
                style={inputStyle("toAccountId")} />
              <FieldError name="toAccountId" />
            </div>
            <div className="form-group">
              <label>Amount (₹)</label>
              <input type="number" min="0.01" step="0.01" placeholder="0.00" value={amount}
                onChange={e => { setAmount(e.target.value); clearFieldError("amount"); }}
                style={inputStyle("amount")} />
              <FieldError name="amount" />
            </div>
            <div className="button-row">
              <button type="submit" disabled={loading}>
                {loading ? "Processing..." : "Review Transfer →"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h2 className="modal-title">⚠️ Confirm Transfer</h2>
            </div>
            <div style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: 20, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>From Account</span>
                <span style={{ fontWeight: 700 }}>#{fromAccountId}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>To Account</span>
                <span style={{ fontWeight: 700 }}>#{toAccountId}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Amount</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: "var(--primary)" }}>₹{Number(amount).toFixed(2)}</span>
              </div>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 20 }}>This action cannot be undone. Please verify the details above.</p>
            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowConfirm(false)}>← Back</button>
              <button onClick={confirmTransfer} disabled={loading}>{loading ? "Processing..." : "Confirm Transfer"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transfers;
