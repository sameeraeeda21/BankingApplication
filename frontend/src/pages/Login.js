import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../context/ThemeContext";
import { validateUsername, validatePassword } from "../utils/validators";

function Login() {
  const navigate = useNavigate();
  const { login, status, error: authError, clearAuthError } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authError) setError(authError);
  }, [authError]);

  function handleChange(field, setter) {
    return (e) => {
      setter(e.target.value);
      setError("");
      clearAuthError();
      if (fieldErrors[field]) {
        setFieldErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
      }
    };
  }

  function validateFields() {
    const errors = {};
    if (!username.trim()) {
      errors.username = "Username is required.";
    } else if (!validateUsername(username)) {
      errors.username = "Username must be 3–30 characters (letters, numbers, underscore only).";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (!validatePassword(password)) {
      errors.password = "Password must be at least 6 characters.";
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateFields();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setLoading(true);
    setError("");
    await login({ username, password });
    setLoading(false);
  }

  return (
    <div className="login-page" data-theme="dark">
      <div className="login-bg-animation" />

      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo">🏛️</div>
          <div>
            <div className="login-brand-name">NovaBank</div>
            <div className="login-brand-tagline">Secure. Simple. Smart Banking.</div>
          </div>
        </div>
        <h1 className="login-hero-title">
          Banking designed for the <span>modern world</span>
        </h1>
        <p className="login-hero-sub">
          Manage accounts, track transactions, and move money — all from one secure,
          intelligent platform built for 2026.
        </p>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button
              type="button"
              onClick={toggleTheme}
              style={{
                background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.6)", padding: "6px 12px", borderRadius: 8,
                fontSize: 12, cursor: "pointer", boxShadow: "none", display: "flex",
                alignItems: "center", gap: 6,
              }}
            >
              {theme === "light" ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>

          <div className="login-card-title">Welcome back</div>
          <div className="login-card-sub">Sign in to your NovaBank account</div>

          <div className="role-select">
            <label className={`role-option${role === "USER" ? " active" : ""}`}>
              <input type="radio" name="role" value="USER" checked={role === "USER"} onChange={() => setRole("USER")} />
              💳 Customer
            </label>
            <label className={`role-option${role === "ADMIN" ? " active" : ""}`}>
              <input type="radio" name="role" value="ADMIN" checked={role === "ADMIN"} onChange={() => setRole("ADMIN")} />
              🛡️ Admin
            </label>
          </div>

          {error && (
            <div className="message error" style={{ marginBottom: 16, background: "rgba(239,68,68,0.15)", borderColor: "rgba(239,68,68,0.3)", color: "#FCA5A5" }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="login-form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={handleChange("username", setUsername)}
                style={fieldErrors.username ? { borderColor: "#F87171" } : {}}
              />
              {fieldErrors.username && (
                <span style={{ color: "#F87171", fontSize: 12, marginTop: 4, display: "block" }}>
                  ⚠ {fieldErrors.username}
                </span>
              )}
            </div>

            <div className="login-form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={handleChange("password", setPassword)}
                style={fieldErrors.password ? { borderColor: "#F87171" } : {}}
              />
              {fieldErrors.password && (
                <span style={{ color: "#F87171", fontSize: 12, marginTop: 4, display: "block" }}>
                  ⚠ {fieldErrors.password}
                </span>
              )}
            </div>

            <button type="submit" className="login-btn" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? (
                <><span className="login-spinner" style={{ width: 16, height: 16, display: "inline-block" }} /> Signing in...</>
              ) : "Sign In →"}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
            Protected by NovaBank Security Protocol v3
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
