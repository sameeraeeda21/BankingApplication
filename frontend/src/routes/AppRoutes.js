import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import Login from "../pages/Login";
import { useAuth } from "../context/AuthContext";

import AdminDashboard from "../pages/admin/Dashboard";
import AdminCustomers from "../pages/admin/Customers";
import AdminAccounts from "../pages/admin/Accounts";
import AdminBranches from "../pages/admin/Branches";
import AdminTransactions from "../pages/admin/Transactions";
import AdminTransfers from "../pages/admin/Transfers";

import UserDashboard from "../pages/user/Dashboard";
import UserDepositWithdraw from "../pages/user/DepositWithdraw";
import UserTransfer from "../pages/user/Transfer";
import UserTransactions from "../pages/user/Transactions";

function AppRoutes() {
  const { loggedIn, role } = useAuth();

  function privatePage(page) {
    return (
      <ProtectedRoute >
        <Layout>{page}</Layout>
      </ProtectedRoute>
    );
  }

  const homeRedirect = role === "ADMIN" ? "/admin/dashboard" : "/user/dashboard";

  return (
    <Routes>
      <Route
        path="/login"
        element={loggedIn ? <Navigate to={homeRedirect} replace /> : <Login />}
      />

      <Route path="/" element={<Navigate to={loggedIn ? homeRedirect : "/login"} replace />} />

      <Route path="/admin/dashboard" element={privatePage(<AdminDashboard />)} />
      <Route path="/admin/customers" element={privatePage(<AdminCustomers />)} />
      <Route path="/admin/accounts" element={privatePage(<AdminAccounts /> )} />
      <Route path="/admin/branches" element={privatePage(<AdminBranches /> )} />
      <Route path="/admin/transactions" element={privatePage(<AdminTransactions /> )} />
      <Route path="/admin/transfers" element={privatePage(<AdminTransfers /> )} />

      <Route path="/user/dashboard" element={privatePage(<UserDashboard /> )} />
      <Route path="/user/deposit-withdraw" element={privatePage(<UserDepositWithdraw /> )} />
      <Route path="/user/transfer" element={privatePage(<UserTransfer /> )} />
      <Route path="/user/transactions" element={privatePage(<UserTransactions /> )} />

      <Route path="*" element={<Navigate to={loggedIn ? homeRedirect : "/login"} replace />} />
    </Routes>
  );
}

export default AppRoutes;
