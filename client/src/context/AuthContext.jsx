import { useState } from "react";
import { AuthContext } from "./authContext";



export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("stayfinder_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("stayfinder_token") || ""
  );

  const login = (userData, authToken) => {
    localStorage.setItem("stayfinder_user", JSON.stringify(userData));
    localStorage.setItem("stayfinder_token", authToken);

    setUser(userData);
    setToken(authToken);
  };

  const logout = () => {
    localStorage.removeItem("stayfinder_user");
    localStorage.removeItem("stayfinder_token");

    setUser(null);
    setToken("");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

