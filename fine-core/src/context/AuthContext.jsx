import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearData, getToken, getUser, isTokenExpired, saveAuthData } from "../utils/authStorage";

const AuthContext = createContext(null);

const readSession = () => {
  const token = getToken();
  if (!token || isTokenExpired(token)) {
    clearData();
    return null;
  }
  return getUser();
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSession);

  // Log out automatically when the 30-minute JWT expires.
  useEffect(() => {
    if (!user) return undefined;
    const timer = setInterval(() => {
      if (isTokenExpired(getToken())) {
        clearData();
        setUser(null);
      }
    }, 30_000);
    return () => clearInterval(timer);
  }, [user]);

  // AuthResponse from backend: { token, userResponse: { id, email, role } }
  const signIn = useCallback((authResponse) => {
    saveAuthData(authResponse.token, authResponse.userResponse);
    setUser(authResponse.userResponse);
  }, []);

  const signOut = useCallback(() => {
    clearData();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, isAuthenticated: !!user, signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
