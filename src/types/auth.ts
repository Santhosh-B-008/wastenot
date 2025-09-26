export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData extends LoginFormData {
  name: string;
  confirmPassword: string;
  organizationName?: string;
}

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  organizationName?: string;
  token: string;
}

export interface AuthError {
  error: string;
}