import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const fallbackAuth: AuthContextType = {
  user: null,
  isAuthenticated: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    const stack = new Error().stack?.split("\n").slice(2, 6).join("\n") ?? "";
    console.error(
      "[AuthContext] useAuth() was called outside of <AuthProvider>. " +
        "Falling back to a logged-out state. Ensure <AuthProvider> wraps all routes in App.tsx.\n" +
        stack
    );
    return fallbackAuth;
  }
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("traana_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email: string, _password: string) => {
    const mockUser: User = { id: "1", email, name: email.split("@")[0] };
    setUser(mockUser);
    localStorage.setItem("traana_user", JSON.stringify(mockUser));
  };

  const register = async (name: string, email: string, _password: string) => {
    const mockUser: User = { id: "1", email, name };
    setUser(mockUser);
    localStorage.setItem("traana_user", JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("traana_user");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
