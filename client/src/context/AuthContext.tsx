import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "../types";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import api from "../config/api";
import toast from "react-hot-toast";


interface AuthResponse {
  user: User;
  token: string;
}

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

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export function AuthProvider({children}: {children: ReactNode}){

  const navigate = useNavigate();
  const queryClient = useQueryClient();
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

  const handleAuthSuccess = (data: AuthResponse, successMessage: string) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("auth_user", JSON.stringify(data.user));
    toast.success(successMessage);
    navigate("/");
  };

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>("/auth/login", credentials);
      return data;
    },
    onSuccess: (data) => handleAuthSuccess(data, "Login successful"),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Login failed"));
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: { name: string; email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>("/auth/register", payload);
      return data;
    },
    onSuccess: (data) => handleAuthSuccess(data, "Registration successful"),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Registration failed"));
    },
  });

  const login = async(email: string, password: string) => {
    try {
      await loginMutation.mutateAsync({ email, password });
    } catch {
      // Handled by loginMutation.onError
    }
  };

  const register = async(name: string, email: string, password: string) => {
    try {
      await registerMutation.mutateAsync({ name, email, password });
    } catch {
      // Handled by registerMutation.onError
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    queryClient.clear();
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