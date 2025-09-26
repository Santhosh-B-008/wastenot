import axios from 'axios';
import { LoginFormData, RegisterFormData, AuthResponse } from '../types/auth';

const API_URL = 'http://localhost:5003/api/auth';

export const authService = {
  async login(data: LoginFormData): Promise<AuthResponse> {
    const response = await axios.post(`${API_URL}/login`, data);
    if (response.data.token) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  async register(data: RegisterFormData): Promise<AuthResponse> {
    const { confirmPassword, ...registerData } = data;
    const response = await axios.post(`${API_URL}/register`, registerData);
    if (response.data.token) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem('user');
  },

  getCurrentUser(): AuthResponse | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
};