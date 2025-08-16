import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("tm_user");
    return raw ? JSON.parse(raw) : null;
  });

  const login = (user, token) => {
    localStorage.setItem("tm_user", JSON.stringify(user));
    localStorage.setItem("tm_token", token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("tm_user");
    localStorage.removeItem("tm_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
