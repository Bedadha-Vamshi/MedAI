import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, AlertCircle, Loader } from 'lucide-react';

const RegisterPage = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'USER'
    }
  });

  const passwordVal = watch('password');

  const onSubmit = async (data) => {
    setServerError(null);
    setFieldErrors(null);
    setLoading(true);

    const payload = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: data.role
    };

    const result = await signup(payload);

    if (result.success) {
      navigate('/profile');
    } else {
      setServerError(result.error);
      if (result.errors) {
        setFieldErrors(result.errors);
      }
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900">Patient Registration</h2>
        <p className="mt-2 text-sm text-slate-500">
          Create an enterprise profile to access prescription & medical hubs
        </p>
      </div>

      {serverError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs text-red-800 font-bold mb-1">{serverError}</div>
            {fieldErrors && (
              <ul className="list-disc pl-4 text-xxs text-red-700 space-y-0.5">
                {Object.values(fieldErrors).map((msg, index) => (
                  <li key={index}>{msg}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              First Name
            </label>
            <input
              type="text"
              placeholder="Jane"
              className={`medical-input ${errors.firstName ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('firstName', { required: 'First name is required' })}
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.firstName.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Last Name
            </label>
            <input
              type="text"
              placeholder="Doe"
              className={`medical-input ${errors.lastName ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('lastName', { required: 'Last name is required' })}
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        {/* Email & Phone Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="jane.doe@gmail.com"
              className={`medical-input ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="+1 555-019-2834"
              className={`medical-input ${errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('phone', { required: 'Phone number is required' })}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        {/* System Authorization Role (Phase 1 Testing Support) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Initial Platform Role (Phase 1 Testing Access)
          </label>
          <select
            className="medical-input cursor-pointer"
            {...register('role')}
          >
            <option value="USER">Patient Client (USER)</option>
            <option value="MANAGER">Store Pharmacist (MANAGER)</option>
            <option value="ADMIN">System Administrator (ADMIN)</option>
          </select>
        </div>

        {/* Password Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 8 characters"
                className={`medical-input pr-10 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters',
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.password.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Match password"
              className={`medical-input ${errors.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('confirmPassword', {
                required: 'Confirm password is required',
                validate: (value) => value === passwordVal || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-medium rounded-2xl shadow-md hover:shadow-lg shadow-brand-500/10 transition-all duration-200 mt-2"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Creating profile...
            </>
          ) : (
            'Complete Registration'
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Already have a profile?{' '}
        <Link to="/login" className="font-bold text-brand-500 hover:text-brand-600 transition-colors">
          Secure Login
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
