import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, AlertCircle, Loader } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [loading, setLoading] = useState(false);

  // If redirected because of token expiration
  const searchParams = new URLSearchParams(location.search);
  const isExpired = searchParams.get('expired') === 'true';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    }
  });

  // Calculate destination route (default based on role after login)
  const from = location.state?.from?.pathname || null;

  const onSubmit = async (data) => {
    setServerError(null);
    setLoading(true);
    
    const result = await login(data.email, data.password, data.rememberMe);
    
    if (result.success) {
      // Determine redirect based on role
      if (from && from !== '/login') {
        navigate(from, { replace: true });
      } else if (result.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/medicines', { replace: true });
      }
    } else {
      setServerError(result.error);
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900">Secure Client Access</h2>
        <p className="mt-2 text-sm text-slate-500">
          Enter credentials to access the e-pharmacy console
        </p>
      </div>

      {isExpired && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800 font-medium">
            Your secure session has expired. Please sign in again.
          </div>
        </div>
      )}

      {serverError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs text-red-800 font-medium">{serverError}</div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Email Address
          </label>
          <input
            type="email"
            placeholder="name@pharmacare.com"
            className={`medical-input ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address format',
              },
            })}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Account Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-brand-500 hover:text-brand-600 transition-colors">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className={`medical-input pr-12 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('password', {
                required: 'Password is required',
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            className="h-4.5 w-4.5 rounded border-slate-300 text-brand-500 focus:ring-brand-500/30 cursor-pointer"
            {...register('rememberMe')}
          />
          <label htmlFor="rememberMe" className="ml-2.5 block text-xs text-slate-600 font-medium select-none cursor-pointer">
            Remember me on this browser
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-medium rounded-2xl shadow-md hover:shadow-lg shadow-brand-500/10 transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Verifying credentials...
            </>
          ) : (
            'Access Dashboard'
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        New to PharmaCare?{' '}
        <Link to="/register" className="font-bold text-brand-500 hover:text-brand-600 transition-colors">
          Create Patient Account
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;
