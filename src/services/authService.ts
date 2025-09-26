import axios from 'axios';
import { LoginFormData, RegisterFormData, AuthResponse } from '../types/auth';

const API_URL = 'http://localhost:5003/api';

export const authService = {
  async login(data: LoginFormData): Promise<AuthResponse> {
    const response = await axios.post(`${API_URL}/auth/login`, data);
    if (response.data.token) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  async register(data: RegisterFormData): Promise<AuthResponse> {
    const { confirmPassword, ...registerData } = data;
    const response = await axios.post(`${API_URL}/auth/register`, registerData);
    if (response.data.token) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('user');
  },

  getCurrentUser(): AuthResponse | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  }
};