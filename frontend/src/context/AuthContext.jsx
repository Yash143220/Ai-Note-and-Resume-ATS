import { createContext, useEffect, useMemo, useState } from "react";
import { studyService } from "../services/studyService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("sf_token");
    if (!token) {
      setLoading(false);
      return;
    }

    studyService
      .me()
      .then((response) => setUser(response.data.user))
      .catch(() => localStorage.removeItem("sf_token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const response = await studyService.login({ email, password });
    localStorage.setItem("sf_token", response.data.token);
    setUser(response.data.user);
  };

  const register = async (name, email, password) => {
    const response = await studyService.register({ name, email, password });
    localStorage.setItem("sf_token", response.data.token);
    setUser(response.data.user);
  };

  const logout = () => {
    localStorage.removeItem("sf_token");
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
