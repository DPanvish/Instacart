import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "../types";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../config/api";
import toast from "react-hot-toast";


interface AuthContextType{
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({children}: {children: ReactNode}){

  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(() => {
    const savedToken = localStorage.getItem("auth_token");
    const savedUser = localStorage.getItem("auth_user");
    return savedToken && savedUser ? (JSON.parse(savedUser) as User) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem("auth_token");
    const savedUser = localStorage.getItem("auth_user");
    return savedToken && savedUser ? savedToken : null;
  });
  const [loading] = useState(false);

  const login = async(email: string, password: string) => {
    try{
      const {data} = await api.post("/auth/login", {
        email,
        password
      });

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      toast.success("Login successful");
      navigate("/");
    }catch(error: unknown){
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Login failed";
      toast.error(message);
    }
  }

  const register = async(name: string, email: string, password: string) => {
    try{
      const {data} = await api.post("/auth/register", {
        name,
        email,
        password
      });

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      toast.success("Registration successful");
      navigate("/");
    }catch(error: unknown){
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Registration failed";
      toast.error(message);
    }
  }

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  }

  const updateUser = (userData: Partial<User>) => {
    if(user){
      const updated = {...user, ...userData};
      setUser(updated);
      localStorage.setItem("auth_user", JSON.stringify(updated));
    }
  }

  return <AuthContext.Provider value={{
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser
  }}>
    {children}
  </AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(){
  const context = useContext(AuthContext);
  if(!context){
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}