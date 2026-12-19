import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  loginUser,
  logoutUser,
  clearError,
  selectLoggedIn,
  selectUsername,
  selectRole,
  selectUserId,
  selectAuthStatus,
  selectAuthError,
} from "../store/slices/authSlice";

/**
 * useAuth – same API as the old AuthContext hook.
 * All existing components that called useAuth() keep working without changes.
 *
 * Returns: { loggedIn, username, role, userId, login, logout, status, error, clearAuthError }
 *
 * NOTE: login() here takes { username, password } (dispatches the thunk).
 * The old AuthContext login() took (token, username, role, userId) directly.
 * Login.js is the only caller of login(), and it is updated accordingly.
 * Every other component only reads { loggedIn, username, role, userId, logout } — unchanged.
 */
export function useAuth() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const loggedIn = useSelector(selectLoggedIn);
  const username = useSelector(selectUsername);
  const role     = useSelector(selectRole);
  const userId   = useSelector(selectUserId);
  const status   = useSelector(selectAuthStatus);
  const error    = useSelector(selectAuthError);

  async function login(credentials) {
    const result = await dispatch(loginUser(credentials));
    if (loginUser.fulfilled.match(result)) {
      const destination =
        result.payload.role === "ADMIN"
          ? "/admin/dashboard"
          : "/user/dashboard";
      navigate(destination);
    }
    return result;
  }

  async function logout() {
    await dispatch(logoutUser());
    navigate("/login");
  }

  function clearAuthError() {
    dispatch(clearError());
  }

  return { loggedIn, username, role, userId, status, error, login, logout, clearAuthError };
}
