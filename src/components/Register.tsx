import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { authService } from '../services/authService';
import { RegisterFormData } from '../types/auth';
import './Auth.css';

const registerSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
    .min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

interface RegisterProps {
  onRegisterSuccess: () => void;
}

export default function Register({ onRegisterSuccess }: RegisterProps) {
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true);
      setError('');
      await authService.register(data);
      onRegisterSuccess();
      window.location.href = '/'; // Redirect to home page after successful registration
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred during registration');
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
          <div className="eco-badge">🌍 Save Food, Save Earth</div>
          <h1>Create Account</h1>
          <p>Join our sustainable food community</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              {...register('name')}
              id="name"
              type="text"
              className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="Enter your full name"
            />
            {errors.name && (
              <div className="error-text">{errors.name.message}</div>
            )}
          </div>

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
              placeholder="Choose a password"
            />
            {errors.password && (
              <div className="error-text">{errors.password.message}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              {...register('confirmPassword')}
              id="confirmPassword"
              type="password"
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Confirm your password"
            />
            {errors.confirmPassword && (
              <div className="error-text">{errors.confirmPassword.message}</div>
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
                Creating Account
                <span className="loading-spinner"></span>
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <div className="switch-form">
            Already have an account?
            <a href="/login">Sign in</a>
          </div>
        </form>
      </div>
    </div>
  );
}