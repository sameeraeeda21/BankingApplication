import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { getErrorMessage } from "../../utils/helpers";
import { validateBranchCode } from "../../utils/validators";

const emptyForm = { branchName: "", branchCode: "", address: "" };

function Branches() {
  const [branches, setBranches] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [viewId, setViewId] = useState("");
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadBranches(page); }, [page]);

  async function loadBranches(p = 0) {
    try { setLoading(true); const r = await api.get("/branches", { params: { page: p, size: 10 } }); setBranches(r.data.content || []); setTotalPages(r.data.totalPages || 0); }
    catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }

  function updateField(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  }

  function validateForm() {
    const errors = {};
    if (!form.branchName.trim()) errors.branchName = "Branch name is required.";
    else if (form.branchName.trim().length < 2) errors.branchName = "Branch name must be at least 2 characters.";

    if (!form.branchCode.trim()) errors.branchCode = "Branch code is required.";
    else if (!validateBranchCode(form.branchCode.toUpperCase())) errors.branchCode = "Branch code must be 2–10 uppercase letters/digits (e.g. BR001).";

    if (!form.address.trim()) errors.address = "Address is required.";
    return errors;
  }

  async function saveBranch(e) {
    e.preventDefault(); setError(""); setMessage("");
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    try {
      const payload = { ...form, branchCode: form.branchCode.toUpperCase() };
      if (editId) { await api.put(`/branches/${editId}`, payload); setMessage("Branch updated."); }
      else { await api.post("/branches", payload); setMessage("Branch created."); }
      setForm(emptyForm); setFieldErrors({}); setEditId(null); setShowCreateModal(false); loadBranches(page);
    } catch (e) { setError(getErrorMessage(e)); }
  }

  function editBranch(b) {
    setEditId(b.id);
    setForm({ branchName: b.branchName, branchCode: b.branchCode, address: b.address });
    setFieldErrors({});
    setShowCreateModal(true);
  }

  async function viewBranch(e) { e.preventDefault(); try { const r = await api.get(`/branches/${viewId}`); setSelectedBranch(r.data); setError(""); } catch (e) { setSelectedBranch(null); setError(getErrorMessage(e)); } }

  async function changeStatus(b) { const action = b.active ? "deactivate" : "activate"; try { await api.patch(`/branches/${b.id}/${action}`); loadBranches(page); } catch (e) { setError(getErrorMessage(e)); } }

  function closeModal() { setShowCreateModal(false); setEditId(null); setForm(emptyForm); setFieldErrors({}); }

  const FieldError = ({ name }) => fieldErrors[name]
    ? <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>⚠ {fieldErrors[name]}</span>
    : null;
  const inputStyle = (name) => fieldErrors[name] ? { borderColor: "var(--danger)" } : {};

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">🏢 Branches</h1>
          <p className="page-subtitle">Manage bank branch locations and codes</p>
        </div>
        <div className="page-header-actions">
          <button className="primary-btn" onClick={() => { setEditId(null); setForm(emptyForm); setFieldErrors({}); setShowCreateModal(true); }}>+ Create Branch</button>
        </div>
      </div>

      {error && <div className="message error">⚠️ {error}</div>}
      {message && <div className="message success">✓ {message}</div>}

      <div className="form-container">
        <h2>View Branch by ID</h2>
        <form className="search-bar" onSubmit={viewBranch}>
          <input type="number" min="1" placeholder="Branch ID" value={viewId} onChange={e => setViewId(e.target.value)} required />
          <button type="submit">View</button>
        </form>
        {selectedBranch && (
          <div className="details-box" style={{ marginTop: 12, marginBottom: 0 }}>
            <p><b>ID:</b> {selectedBranch.id}</p>
            <p><b>Name:</b> {selectedBranch.branchName}</p>
            <p><b>Code:</b> <span style={{ fontFamily: "monospace" }}>{selectedBranch.branchCode}</span></p>
            <p><b>Address:</b> {selectedBranch.address}</p>
            <p><b>Status:</b> <span className={selectedBranch.active ? "active" : "inactive"}>{selectedBranch.active ? "Active" : "Inactive"}</span></p>
          </div>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Code</th><th>Address</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
            ) : branches.map(b => (
              <tr key={b.id}>
                <td style={{ fontWeight: 600, color: "var(--primary)" }}>#{b.id}</td>
                <td style={{ fontWeight: 500 }}>{b.branchName}</td>
                <td><span style={{ fontFamily: "monospace", background: "var(--surface2)", padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>{b.branchCode}</span></td>
                <td style={{ color: "var(--text-muted)" }}>{b.address}</td>
                <td><span className={`badge ${b.active ? "badge-green" : "badge-red"}`}>{b.active ? "● Active" : "● Inactive"}</span></td>
                <td>
                  <button className="small secondary" onClick={() => editBranch(b)}>✏️ Edit</button>
                  <button className={`small ${b.active ? "danger" : "secondary"}`} onClick={() => changeStatus(b)}>{b.active ? "Deactivate" : "Activate"}</button>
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

      {showCreateModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editId ? "✏️ Edit Branch" : "🏢 Create Branch"}</h2>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={saveBranch} noValidate>
              <div className="form-group">
                <label>Branch Name</label>
                <input name="branchName" value={form.branchName} onChange={updateField} style={inputStyle("branchName")} placeholder="e.g. Main Street Branch" />
                <FieldError name="branchName" />
              </div>
              <div className="form-group">
                <label>Branch Code</label>
                <input name="branchCode" value={form.branchCode} onChange={updateField} style={inputStyle("branchCode")} placeholder="e.g. BR001" maxLength={10} />
                <FieldError name="branchCode" />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input name="address" value={form.address} onChange={updateField} style={inputStyle("address")} />
                <FieldError name="address" />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={closeModal}>Cancel</button>
                <button type="submit">{editId ? "Update Branch" : "Create Branch"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Branches;
