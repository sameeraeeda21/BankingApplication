import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const ADMIN_LINKS = [
  { to: "/admin/dashboard",    label: "Dashboard",    icon: "📊" },
  { to: "/admin/customers",    label: "Customers",    icon: "👥" },
  { to: "/admin/accounts",     label: "Accounts",     icon: "🏦" },
  { to: "/admin/branches",     label: "Branches",     icon: "🏢" },
  { to: "/admin/transfers",    label: "Transfers",    icon: "↔️" },
  { to: "/admin/transactions", label: "Transactions", icon: "💸" },
 
];

const USER_LINKS = [
  { to: "/user/dashboard",        label: "Dashboard",         icon: "📊" },
  { to: "/user/deposit-withdraw", label: "Deposit / Withdraw", icon: "💳" },
  { to: "/user/transfer",         label: "Transfer",          icon: "↔️" },
  { to: "/user/transactions",     label: "My Transactions",   icon: "📋" },
];

function getInitials(name) {
  return (name || "U").slice(0, 2).toUpperCase();
}

function Layout({ children }) {
  const { username, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = role === "ADMIN" ? ADMIN_LINKS : USER_LINKS;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function closeSidebar() { setSidebarOpen(false); }

  return (
    <div className="layout" data-theme={theme}>

      <div
        className={`sidebar-overlay${sidebarOpen ? " show" : ""}`}
        onClick={closeSidebar}
      />

      {/* SIDEBAR */}
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">🏛️</div>
          <div className="sidebar-brand-text">
            <div className="sidebar-brand-name">NovaBank</div>
            <div className="sidebar-brand-tagline">Secure Banking</div>
          </div>
        </div>

        <div className="sidebar-role">
          <div className="sidebar-avatar">{getInitials(username)}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-username">{username || "User"}</div>
            <div className="sidebar-userrole">{role === "ADMIN" ? "Administrator" : "Customer"}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `sidebar-link${isActive ? " active" : ""}`
              }
              onClick={closeSidebar}
            >
              <span className="sidebar-link-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <span style={{ fontSize: 16 }}>⏻</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <button
            className="topbar-hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>

          <div className="topbar-spacer" />

          <div className="topbar-actions">
            <button
              className="topbar-btn theme-toggle"
              onClick={toggleTheme}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="page-body">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;