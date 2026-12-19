/**
 * AuthContext – compatibility shim for Redux migration.
 *
 * useCustomerAccount and any other file that imports useAuth from this path
 * will automatically get the Redux-backed version with the identical API:
 *   { loggedIn, username, role, userId, login, logout }
 *
 * No file outside of Login.js and index.js needed to be touched.
 */
export { useAuth } from "../hooks/useAuth";

// AuthProvider is no longer needed (Redux Provider replaces it),
// but we export a passthrough so any file that imports AuthProvider
// from this path still compiles without errors.
import React from "react";
export function AuthProvider({ children }) {
  return <>{children}</>;
}
