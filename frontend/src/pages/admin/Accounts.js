import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { formatMoney, getErrorMessage } from "../../utils/helpers";
import { validateAccountNo, validatePositiveAmount } from "../../utils/validators";

const emptyForm = { accountNo: "", balance: "", customerId: "", branchId: "" };

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [viewId, setViewId] = useState("");
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [operation, setOperation] = useState({ accountId: "", amount: "", type: "deposit" });
  const [opError, setOpError] = useState("");
  const [balanceId, setBalanceId] = useState("");
  const [balance, setBalance] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAccounts(page); }, [page]);

  async function loadAccounts(p = 0) {
    try {
      setLoading(true);
      const r = await api.get("/accounts", { params: { page: p, size: 10 } });
      setAccounts(r.data.content || []);
      setTotalPages(r.data.totalPages || 0);
    } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }

  function updateField(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  }

  function validateAccountForm() {
    const errors = {};
    if (!form.accountNo.trim()) errors.accountNo = "Account number is required.";
    else if (!validateAccountNo(form.accountNo)) errors.accountNo = "Account number must be 4–20 alphanumeric characters.";

    if (form.balance === "" || form.balance === null) errors.balance = "Balance is required.";
    else if (Number(form.balance) < 0) errors.balance = "Balance cannot be negative.";

    if (!form.customerId || Number(form.customerId) < 1) errors.customerId = "Valid Customer ID is required.";
    if (!form.branchId || Number(form.branchId) < 1) errors.branchId = "Valid Branch ID is required.";
    return errors;
  }

  async function saveAccount(e) {
    e.preventDefault(); setError(""); setMessage("");
    const errors = validateAccountForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    const data = { accountNo: form.accountNo, balance: Number(form.balance), customerId: Number(form.customerId), branchId: Number(form.branchId) };
    try {
      const r = editId ? await api.put(`/accounts/${editId}`, data) : await api.post("/accounts", data);
      if (r.data.id === -1) { setError("Account creation failed — a required service is unavailable."); return; }
      setMessage(editId ? "Account updated." : "Account created.");
      setForm(emptyForm); setFormErrors({}); setEditId(null); setShowAccountModal(false); loadAccounts(page);
    } catch (e) { setError(getErrorMessage(e)); }
  }

  function editAccount(a) {
    setEditId(a.id);
    setForm({ accountNo: a.accountNo, balance: a.balance, customerId: a.customerId, branchId: a.branchId });
    setFormErrors({});
    setShowAccountModal(true);
  }

  async function viewAccount(e) {
    e.preventDefault();
    try { const r = await api.get(`/accounts/${viewId}`); setSelectedAccount(r.data); setError(""); }
    catch (e) { setSelectedAccount(null); setError(getErrorMessage(e)); }
  }

  async function runOperation(e) {
    e.preventDefault(); setOpError(""); setMessage("");
    if (!operation.accountId || Number(operation.accountId) < 1) { setOpError("Valid Account ID is required."); return; }
    if (!validatePositiveAmount(operation.amount)) { setOpError("Amount must be greater than 0."); return; }
    try {
      const r = await api.post(`/accounts/${operation.accountId}/${operation.type}`, null, { params: { amount: Number(operation.amount) } });
      setMessage(r.data);
      setOperation({ ...operation, amount: "" });
      loadAccounts(page);
    } catch (e) { setOpError(getErrorMessage(e)); }
  }

  async function checkBalance(e) {
    e.preventDefault();
    try { const r = await api.get(`/accounts/${balanceId}/balance`); setBalance(r.data); setError(""); }
    catch (e) { setBalance(null); setError(getErrorMessage(e)); }
  }

  async function changeStatus(a) {
    const action = a.active ? "deactivate" : "activate";
    try { await api.patch(`/accounts/${a.id}/${action}`); loadAccounts(page); }
    catch (e) { setError(getErrorMessage(e)); }
  }

  function closeModal() { setShowAccountModal(false); setEditId(null); setForm(emptyForm); setFormErrors({}); }

  const FieldError = ({ name, errors }) => errors[name]
    ? <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>⚠ {errors[name]}</span>
    : null;
  const inputStyle = (name, errors) => errors[name] ? { borderColor: "var(--danger)" } : {};

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">🏦 Accounts</h1>
          <p className="page-subtitle">Manage bank accounts and balances</p>
        </div>
        <div className="page-header-actions">
          <button className="primary-btn" onClick={() => { setEditId(null); setForm(emptyForm); setFormErrors({}); setShowAccountModal(true); }}>+ Create Account</button>
        </div>
      </div>

      {error && <div className="message error">⚠️ {error}</div>}
      {message && <div className="message success">✓ {message}</div>}

      <div className="form-row" style={{ marginBottom: 24 }}>
        <div className="form-container" style={{ marginBottom: 0 }}>
          <h2>Deposit / Withdraw</h2>
          {opError && <div className="message error" style={{ marginBottom: 12 }}>⚠️ {opError}</div>}
          <form onSubmit={runOperation} noValidate>
            <div className="form-group">
              <label>Account ID</label>
              <input type="number" min="1" value={operation.accountId}
                onChange={e => { setOperation({ ...operation, accountId: e.target.value }); setOpError(""); }} />
            </div>
            <div className="form-group">
              <label>Operation</label>
              <select value={operation.type} onChange={e => setOperation({ ...operation, type: e.target.value })}>
                <option value="deposit">Deposit</option>
                <option value="withdraw">Withdraw</option>
              </select>
            </div>
            <div className="form-group">
              <label>Amount (₹)</label>
              <input type="number" min="0.01" step="0.01" placeholder="0.00" value={operation.amount}
                onChange={e => { setOperation({ ...operation, amount: e.target.value }); setOpError(""); }} />
            </div>
            <button type="submit">Submit</button>
          </form>
        </div>

        <div className="form-container" style={{ marginBottom: 0 }}>
          <h2>Balance Inquiry</h2>
          <form onSubmit={checkBalance}>
            <div className="form-group">
              <label>Account ID</label>
              <input type="number" min="1" value={balanceId} onChange={e => setBalanceId(e.target.value)} required />
            </div>
            <button type="submit">Check Balance</button>
          </form>
          {balance !== null && (
            <div className="details-box" style={{ marginTop: 12, marginBottom: 0 }}>
              <p><b>Balance:</b> <span style={{ fontSize: 18, fontWeight: 700, color: "var(--success)" }}>{formatMoney(balance)}</span></p>
            </div>
          )}

          <div style={{ marginTop: 20 }}>
            <h2 style={{ marginBottom: 12 }}>View Account</h2>
            <form className="search-bar" onSubmit={viewAccount} style={{ marginBottom: 0 }}>
              <input type="number" min="1" placeholder="Account ID" value={viewId} onChange={e => setViewId(e.target.value)} required />
              <button type="submit">View</button>
            </form>
            {selectedAccount && (
              <div className="details-box" style={{ marginTop: 12, marginBottom: 0 }}>
                <p><b>ID:</b> {selectedAccount.id}</p>
                <p><b>Account No:</b> {selectedAccount.accountNo}</p>
                <p><b>Balance:</b> {formatMoney(selectedAccount.balance)}</p>
                <p><b>Customer ID:</b> {selectedAccount.customerId}</p>
                <p><b>Branch ID:</b> {selectedAccount.branchId}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>ID</th><th>Account No</th><th>Balance</th><th>Customer</th><th>Branch</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading...</td></tr>
            ) : accounts.map(a => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600, color: "var(--primary)" }}>#{a.id}</td>
                <td><span style={{ fontFamily: "monospace", fontSize: 13 }}>{a.accountNo}</span></td>
                <td style={{ fontWeight: 600 }}>{formatMoney(a.balance)}</td>
                <td>#{a.customerId}</td>
                <td>#{a.branchId}</td>
                <td><span className={`badge ${a.active ? "badge-green" : "badge-red"}`}>{a.active ? "● Active" : "● Inactive"}</span></td>
                <td>
                  <button className="small secondary" onClick={() => editAccount(a)}>✏️ Edit</button>
                  <button className={`small ${a.active ? "danger" : "secondary"}`} onClick={() => changeStatus(a)}>{a.active ? "Deactivate" : "Activate"}</button>
                </td>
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

      {showAccountModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editId ? "✏️ Edit Account" : "🏦 Create Account"}</h2>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={saveAccount} noValidate>
              <div className="form-group">
                <label>Account Number</label>
                <input name="accountNo" value={form.accountNo} onChange={updateField}
                  placeholder="e.g. ACC10042" style={inputStyle("accountNo", formErrors)} />
                <FieldError name="accountNo" errors={formErrors} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Initial Balance (₹)</label>
                  <input type="number" min="0" step="0.01" name="balance" value={form.balance} onChange={updateField}
                    placeholder="0.00" style={inputStyle("balance", formErrors)} />
                  <FieldError name="balance" errors={formErrors} />
                </div>
                <div className="form-group">
                  <label>Customer ID</label>
                  <input type="number" min="1" name="customerId" value={form.customerId} onChange={updateField}
                    style={inputStyle("customerId", formErrors)} />
                  <FieldError name="customerId" errors={formErrors} />
                </div>
                <div className="form-group">
                  <label>Branch ID</label>
                  <input type="number" min="1" name="branchId" value={form.branchId} onChange={updateField}
                    style={inputStyle("branchId", formErrors)} />
                  <FieldError name="branchId" errors={formErrors} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={closeModal}>Cancel</button>
                <button type="submit">{editId ? "Update Account" : "Create Account"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;
