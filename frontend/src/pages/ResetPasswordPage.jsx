import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Loader, Eye, EyeOff } from 'lucide-react';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { password: '', confirmPassword: '' }
  });

  const passwordVal = watch('password');

  const onSubmit = (data) => {
    setLoading(true);
    // Simulate API update password
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  if (submitted) {
    return (
      <div className="text-center py-4">
        <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-heal-50 border border-heal-100 text-heal-500 mb-6 shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">Password Modified</h2>
        <p className="mt-4 text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
          Your account credentials have been successfully updated. You can now use your new password to sign in to the platform.
        </p>
        <div className="mt-8">
          <Link
            to="/login"
            className="w-full inline-flex justify-center items-center gap-2 py-3 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-2xl shadow-sm transition-all duration-200"
          >
            Go to Secure Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900">Reset Password</h2>
        <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
          Please select a strong password that you do not use on other online profiles.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Password */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            New Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Min 8 characters"
              className={`medical-input pr-11 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('password', {
                required: 'New password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600 font-medium">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            placeholder="Match password"
            className={`medical-input ${errors.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === passwordVal || 'Passwords do not match',
            })}
          />
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-600 font-medium">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-medium rounded-2xl shadow-md hover:shadow-lg transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Updating credentials...
            </>
          ) : (
            'Save New Password'
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-500 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Cancel reset
        </Link>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
