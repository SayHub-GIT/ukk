import { useCallback, useEffect, useMemo, useState } from "react";
import { setAuthFailureHandler } from "../services/api";
import {
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "../services/authService";
import { AuthContext } from "./AuthContextObject";

const TOKEN_KEY = "aurevia_token";
const USER_KEY = "aurevia_user";

const readStoredUser = () => {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(clearAuth);
    setLoading(false);

    return () => setAuthFailureHandler(null);
  }, [clearAuth]);

  const login = useCallback(async (credentials) => {
    const result = await loginRequest(credentials);

    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setToken(result.token);
    setCurrentUser(result.user);

    return result;
  }, []);

  const register = useCallback((payload) => registerRequest(payload), []);

  const logout = useCallback(async () => {
    await logoutRequest();
    clearAuth();
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      isStaff: ["admin", "manager", "receptionist"].includes(currentUser?.role),
      login,
      register,
      logout,
      currentUser,
      loading,
      token,
      user: currentUser,
    }),
    [currentUser, loading, login, logout, register, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
