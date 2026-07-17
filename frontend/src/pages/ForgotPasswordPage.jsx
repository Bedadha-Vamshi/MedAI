import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowLeft, Loader } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '' }
  });

  const onSubmit = (data) => {
    setLoading(true);
    // Simulate API call for reset link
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
        <h2 className="text-2xl font-extrabold text-slate-900">Recovery Link Dispatched</h2>
        <p className="mt-4 text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
          We have sent a secure reset link to your email. Please check your inbox and click the validation link to select a new password.
        </p>
        <div className="mt-8">
          <Link
            to="/reset-password"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-2xl shadow-sm transition-all duration-200"
          >
            Go to Reset Password UI (Simulation)
          </Link>
        </div>
        <div className="mt-6">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-brand-500 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Secure Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900">Forgot Password</h2>
        <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
          Enter the email associated with your profile, and we will send a password reset verification link.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Register Email Address
          </label>
          <div className="relative">
            <input
              type="email"
              placeholder="name@pharmacare.com"
              className={`medical-input pl-11 ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address format',
                },
              })}
            />
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          </div>
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600 font-medium">
              {errors.email.message}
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
              Checking record...
            </>
          ) : (
            'Dispatch Recovery Link'
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-500 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Return to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
