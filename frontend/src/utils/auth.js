const TOKEN_KEY = "bankingToken";
const USERNAME_KEY = "bankingUsername";
const ROLE_KEY = "bankingRole";
const USER_ID_KEY = "bankingUserId";

export function saveToken(token, username, role, userId) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
  localStorage.setItem(ROLE_KEY, role);
  if (userId !== undefined && userId !== null) {
    localStorage.setItem(USER_ID_KEY, String(userId));
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY) || "";
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY) || "";
}

export function getUserId() {
  return localStorage.getItem(USER_ID_KEY) || "";
}

export function isAdmin() {
  return getRole().toUpperCase() === "ADMIN";
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(USER_ID_KEY);
}

export function hasValidToken() {
  const token = getToken();

  if (!token) {
    return false;
  }

  try {
    let encodedPayload = token.split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    while (encodedPayload.length % 4) {
      encodedPayload += "=";
    }

    const payload = JSON.parse(atob(encodedPayload));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      removeToken();
      return false;
    }
    return true;
  } catch (error) {
    removeToken();
    return false;
  }
}
