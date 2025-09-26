import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { authService } from '../services/authService';
import { LoginFormData } from '../types/auth';
import './Auth.css';

const loginSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
});

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError('');
      await authService.login(data);
      onLoginSuccess();
      window.location.href = '/'; // Redirect to home page after successful login
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Animated sustainability icons */}
      <div className="eco-icon">🌱</div>
      <div className="eco-icon">♻️</div>
      <div className="eco-icon">🥬</div>
      <div className="eco-icon">🌿</div>
      
      {/* Pulse circles */}
      <div className="pulse-circle"></div>
      <div className="pulse-circle"></div>

      <div className="auth-card">
        <div className="auth-header">
          <div className="eco-badge">🌍 Reduce Food Waste</div>
          <h1>Welcome Back!</h1>
          <p>Join us in the fight against food waste</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              {...register('email')}
              id="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="Enter your email"
            />
            {errors.email && (
              <div className="error-text">{errors.email.message}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              {...register('password')}
              id="password"
              type="password"
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Enter your password"
            />
            {errors.password && (
              <div className="error-text">{errors.password.message}</div>
            )}
          </div>

          {error && <div className="error-text">{error}</div>}

          <button
            type="submit"
            disabled={isLoading}
            className="submit-button"
          >
            {isLoading ? (
              <>
                Signing in
                <span className="loading-spinner"></span>
              </>
            ) : (
              'Sign in'
            )}
          </button>

          <div className="switch-form">
            Don't have an account?
            <a href="/register">Create Account</a>
          </div>
        </form>
      </div>
    </div>
  );
}