import { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

// Wrapping the whole app in this provider means any component can call
// useAuth() to read the current user or trigger login/logout, instead of
// passing user/setUser props down through every layer of the component tree.
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('karma_user');
    const storedToken = localStorage.getItem('karma_token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('karma_token', data.token);
    localStorage.setItem('karma_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('karma_token');
    localStorage.removeItem('karma_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook so components do `const { user } = useAuth()` instead of
// importing useContext + AuthContext everywhere.
export const useAuth = () => useContext(AuthContext);
