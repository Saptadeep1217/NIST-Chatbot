import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const s = sessionStorage.getItem("nist_user");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  const login = (userData) => {
    sessionStorage.setItem("nist_user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    sessionStorage.removeItem("nist_user");
    setUser(null);
  };

  const isOperator = user && user.role === "operator";
  const isStudent  = user && user.role !== "operator";

  return (
    <AuthContext.Provider value={{ user, login, logout, isOperator, isStudent }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
