import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  saveToken,
  removeToken,
  getToken,
  getUsername,
  getRole,
  getUserId,
  hasValidToken,
} from "../../utils/auth";
import api from "../../services/api";

// ─── Async Thunks ────────────────────────────────────────────────────────────

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/users/login", { username, password });
      const data = response.data;
      if (!data || !data.token) {
        return rejectWithValue("Invalid login response.");
      }
      saveToken(data.token, data.username, data.role, data.userId);
      return {
        token: data.token,
        username: data.username,
        role: data.role,
        userId:
          data.userId !== undefined && data.userId !== null
            ? String(data.userId)
            : "",
      };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Login failed.";
      return rejectWithValue(
        typeof message === "string" ? message : "Login failed."
      );
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  removeToken();
});

// ─── Rehydrate from localStorage on page load ────────────────────────────────

function buildInitialState() {
  if (hasValidToken()) {
    return {
      loggedIn: true,
      token: getToken(),
      username: getUsername(),
      role: getRole(),
      userId: getUserId(),
      status: "idle",
      error: null,
    };
  }
  return {
    loggedIn: false,
    token: null,
    username: "",
    role: "",
    userId: "",
    status: "idle",
    error: null,
  };
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: "auth",
  initialState: buildInitialState(),
  reducers: {
    // Called by the API interceptor on 401/403
    clearAuth(state) {
      removeToken();
      state.loggedIn = false;
      state.token = null;
      state.username = "";
      state.role = "";
      state.userId = "";
      state.status = "idle";
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const { token, username, role, userId } = action.payload;
        state.status = "succeeded";
        state.loggedIn = true;
        state.token = token;
        state.username = username;
        state.role = role;
        state.userId = userId;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Login failed.";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loggedIn = false;
        state.token = null;
        state.username = "";
        state.role = "";
        state.userId = "";
        state.status = "idle";
        state.error = null;
      });
  },
});

export const { clearAuth, clearError } = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectLoggedIn   = (state) => state.auth.loggedIn;
export const selectUsername   = (state) => state.auth.username;
export const selectRole       = (state) => state.auth.role;
export const selectUserId     = (state) => state.auth.userId;
export const selectToken      = (state) => state.auth.token;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError  = (state) => state.auth.error;

export default authSlice.reducer;
