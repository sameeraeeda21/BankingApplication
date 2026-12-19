import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { getErrorMessage, getList } from "../../utils/helpers";
import { validateEmail, validatePhone, validateUsername, validatePassword } from "../../utils/validators";

const emptyForm = { name: "", email: "", phone: "", address: "", username: "", password: "" };

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [viewId, setViewId] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => { loadCustomers(page); }, [page]);

  async function loadCustomers(p = 0) {
    try {
      setLoading(true);
      const response = await api.get("/customers", { params: { page: p, size: 10 } });
      setCustomers(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }

  function updateField(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  }

  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Name is required.";
    else if (form.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

    if (!form.email.trim()) errors.email = "Email is required.";
    else if (!validateEmail(form.email)) errors.email = "Enter a valid email address.";

    if (!form.phone.trim()) errors.phone = "Phone is required.";
    else if (!validatePhone(form.phone)) errors.phone = "Enter a valid phone number (7–15 digits).";

    if (!editId) {
      if (!form.username.trim()) errors.username = "Username is required.";
      else if (!validateUsername(form.username)) errors.username = "Username must be 3–30 chars (letters, numbers, underscore).";

      if (!form.password) errors.password = "Password is required.";
      else if (!validatePassword(form.password)) errors.password = "Password must be at least 6 characters.";
    }
    return errors;
  }

  async function saveCustomer(e) {
    e.preventDefault(); setError(""); setMessage("");
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    try {
      if (editId) {
        await api.put(`/customers/${editId}`, { name: form.name, email: form.email, phone: form.phone, address: form.address });
        setMessage("Customer updated successfully.");
      } else {
        // check first, so a rejected customer does not leave a login behind
        const taken = await api.get("/customers/search/email", { params: { email: form.email } })
          .then(() => true, () => false);
        if (taken) { setFieldErrors({ email: "A customer with this email already exists." }); return; }
        const userRes = await api.post("/auth/users", { username: form.username, password: form.password, role: "USER" });
        await api.post("/customers", { name: form.name, email: form.email, phone: form.phone, address: form.address, userId: userRes.data.id });
        setMessage("Customer created successfully.");
      }
      setForm(emptyForm); setFieldErrors({}); setEditId(null); setShowCreateModal(false); loadCustomers(page);
    } catch (e) { setError(getErrorMessage(e)); }
  }

  function editCustomer(c) {
    setEditId(c.id);
    setForm({ name: c.name || "", email: c.email || "", phone: c.phone || "", address: c.address || "", username: "", password: "" });
    setFieldErrors({});
    setShowCreateModal(true);
  }

  function openCreate() { setEditId(null); setForm(emptyForm); setFieldErrors({}); setShowCreateModal(true); }

  async function viewCustomer(e) {
    e.preventDefault();
    try { const r = await api.get(`/customers/${viewId}`); setSelectedCustomer(r.data); setError(""); }
    catch (e) { setSelectedCustomer(null); setError(getErrorMessage(e)); }
  }

  async function changeStatus(c) {
    const action = c.active ? "deactivate" : "activate";
    try { await api.patch(`/customers/${c.id}/${action}`); setMessage(`Customer ${action}d.`); loadCustomers(page); }
    catch (e) { setError(getErrorMessage(e)); }
  }

  const filtered = customers.filter(c =>
    !searchTerm ||
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(c.id).includes(searchTerm)
  );

  const FieldError = ({ name }) => fieldErrors[name]
    ? <span style={{ color: "var(--danger)", fontSize: 12, marginTop: 4, display: "block" }}>⚠ {fieldErrors[name]}</span>
    : null;

  const inputStyle = (name) => fieldErrors[name] ? { borderColor: "var(--danger)" } : {};

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage customer accounts and profiles</p>
        </div>
        <div className="page-header-actions">
          <button className="primary-btn" onClick={openCreate}>+ Create Customer</button>
        </div>
      </div>

      {error && <div className="message error">⚠️ {error}</div>}
      {message && <div className="message success">✓ {message}</div>}

      <div className="surface" style={{ padding: "16px 20px", marginBottom: 16 }}>
        <div className="search-bar" style={{ marginBottom: 0 }}>
          <input type="text" placeholder="🔍 Search by name, email, or ID..." value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)} />
          <button className="secondary" onClick={() => setSearchTerm("")} style={{ whiteSpace: "nowrap" }}>Clear</button>
        </div>
      </div>

      <div className="form-container">
        <h2>View Customer by ID</h2>
        <form className="search-bar" onSubmit={viewCustomer}>
          <input type="number" min="1" placeholder="Customer ID" value={viewId} onChange={e => setViewId(e.target.value)} required />
          <button type="submit">View</button>
        </form>
        {selectedCustomer && (
          <div className="details-box" style={{ marginTop: 12, marginBottom: 0 }}>
            <p><b>ID:</b> {selectedCustomer.id}</p>
            <p><b>Name:</b> {selectedCustomer.name}</p>
            <p><b>Email:</b> {selectedCustomer.email}</p>
            <p><b>Phone:</b> {selectedCustomer.phone}</p>
            <p><b>Status:</b> <span className={selectedCustomer.active ? "active" : "inactive"}>{selectedCustomer.active ? "Active" : "Inactive"}</span></p>
          </div>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
                <span className="spinner" style={{ display: "inline-block", marginRight: 8 }} />Loading...
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No customers found</td></tr>
            ) : (
              filtered.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600, color: "var(--primary)" }}>#{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>
                    <span className={`badge ${c.active ? "badge-green" : "badge-red"}`}>
                      {c.active ? "● Active" : "● Inactive"}
                    </span>
                  </td>
                  <td>
                    <button className="small secondary" onClick={() => editCustomer(c)}>✏️ Edit</button>
                    <button className={`small ${c.active ? "danger" : "secondary"}`} onClick={() => changeStatus(c)}>
                      {c.active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="pagination">
          <button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button>
          <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
          <button className="secondary" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editId ? "✏️ Edit Customer" : "👤 Create Customer"}</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>✕</button>
            </div>
            <form onSubmit={saveCustomer} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input name="name" value={form.name} onChange={updateField} style={inputStyle("name")} />
                  <FieldError name="name" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} onChange={updateField} style={inputStyle("email")} />
                  <FieldError name="email" />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input name="phone" placeholder="e.g. 9876543210" value={form.phone} onChange={updateField} style={inputStyle("phone")} />
                  <FieldError name="phone" />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input name="address" value={form.address} onChange={updateField} />
                </div>
                {!editId && <>
                  <div className="form-group">
                    <label>Username</label>
                    <input name="username" placeholder="min. 3 chars" value={form.username} onChange={updateField} style={inputStyle("username")} />
                    <FieldError name="username" />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" name="password" placeholder="min. 6 chars" value={form.password} onChange={updateField} style={inputStyle("password")} />
                    <FieldError name="password" />
                  </div>
                </>}
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit">{editId ? "Update Customer" : "Create Customer"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;
