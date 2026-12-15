import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("cv_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) localStorage.setItem("cv_user", JSON.stringify(user));
    else localStorage.removeItem("cv_user");
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      setUser,
      async login(email, password) {
        const { data } = await api.post("/auth/login/", { email, password });
        localStorage.setItem("cv_access", data.access);
        localStorage.setItem("cv_refresh", data.refresh);
        setUser(data.user);
        return data.user;
      },
      async register(payload) {
        await api.post("/auth/register/", payload);
        const { data } = await api.post("/auth/login/", { email: payload.email, password: payload.password });
        localStorage.setItem("cv_access", data.access);
        localStorage.setItem("cv_refresh", data.refresh);
        setUser(data.user);
        return data.user;
      },
      logout() {
        localStorage.removeItem("cv_access");
        localStorage.removeItem("cv_refresh");
        localStorage.removeItem("cv_user");
        setUser(null);
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
