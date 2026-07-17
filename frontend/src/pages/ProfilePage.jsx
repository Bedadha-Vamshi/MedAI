import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { User, Phone, Mail, Shield, CheckCircle2, AlertCircle, Loader2, KeyRound } from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const { register: registerProfile, handleSubmit: handleProfileSubmit, setValue: setProfileValue, formState: { errors: profileErrors } } = useForm();
  const { register: registerPassword, handleSubmit: handlePasswordSubmit, watch: watchPassword, reset: resetPasswordForm, formState: { errors: passwordErrors } } = useForm();
  const newPasswordVal = watchPassword('newPassword');

  useEffect(() => {
    if (user) {
      setProfileValue('firstName', user.firstName);
      setProfileValue('lastName', user.lastName);
      setProfileValue('email', user.email);
      setProfileValue('phone', user.phone);
    }
  }, [user, setProfileValue]);

  const onUpdateProfile = async (data) => {
    setProfileSuccess(false); setProfileError(null); setProfileLoading(true);
    const result = await updateProfile({ firstName: data.firstName, lastName: data.lastName, phone: data.phone });
    if (result.success) { setProfileSuccess(true); setTimeout(() => setProfileSuccess(false), 4000); } 
    else { setProfileError(result.error); }
    setProfileLoading(false);
  };

  const onUpdatePassword = async (data) => {
    setPasswordSuccess(false); setPasswordError(null); setPasswordLoading(true);
    const result = await updateProfile({ firstName: user.firstName, lastName: user.lastName, phone: user.phone, currentPassword: data.currentPassword, newPassword: data.newPassword });
    if (result.success) { setPasswordSuccess(true); resetPasswordForm(); setTimeout(() => setPasswordSuccess(false), 4000); } 
    else { setPasswordError(result.error); }
    setPasswordLoading(false);
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN': return 'badge-error';
      case 'MANAGER': return 'badge-warning';
      default: return 'badge-info';
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="skeleton h-48 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="skeleton h-64" />
          <div className="lg:col-span-2 space-y-8">
            <div className="skeleton h-96" />
            <div className="skeleton h-96" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Banner */}
      <div className="premium-card p-8 mb-8 relative overflow-hidden bg-gradient-to-r from-slate-900 to-brand-900 text-white border-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-[80px] -mr-10 -mt-10 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl font-extrabold border border-white/20 shadow-xl">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold mb-1 tracking-tight">{user.firstName} {user.lastName}</h1>
              <p className="text-brand-100 flex items-center gap-2">
                <Mail className="w-4 h-4" /> {user.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`badge bg-white/10 text-white border-white/20 px-4 py-2`}>
              {user.role} ACCOUNT
            </span>
            <span className="badge bg-heal-500/20 text-heal-300 border-heal-500/30 px-4 py-2">
              <span className="w-2 h-2 rounded-full bg-heal-400 animate-pulse" /> {user.status}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Security Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="premium-card p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-brand-500" /> Platform Security
            </h2>
            <div className="space-y-4 text-sm text-slate-600">
              <p className="leading-relaxed">Your session tokens are securely signed with 256-bit encryption on our Spring Boot servers.</p>
              <div className="divider my-4" />
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-400 text-xs uppercase tracking-wider">Auth Scheme</span>
                  <span className="font-mono bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg text-xs font-bold text-slate-700">JWT Bearer</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-400 text-xs uppercase tracking-wider">Encryption</span>
                  <span className="font-mono bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg text-xs font-bold text-slate-700">BCrypt Hash</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-400 text-xs uppercase tracking-wider">Account ID</span>
                  <span className="font-mono bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg text-xs font-bold text-slate-700">#{user.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile */}
          <div className="premium-card p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-brand-500" />
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-500" /> Profile Information
            </h2>
            {profileSuccess && <div className="alert-success mb-6 flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> Changes saved successfully.</div>}
            {profileError && <div className="alert-error mb-6 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> {profileError}</div>}
            
            <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="input-label">First Name</label>
                  <input type="text" className="medical-input" {...registerProfile('firstName', { required: 'Required' })} />
                  {profileErrors.firstName && <span className="text-xs font-bold text-red-500 mt-1">{profileErrors.firstName.message}</span>}
                </div>
                <div>
                  <label className="input-label">Last Name</label>
                  <input type="text" className="medical-input" {...registerProfile('lastName', { required: 'Required' })} />
                  {profileErrors.lastName && <span className="text-xs font-bold text-red-500 mt-1">{profileErrors.lastName.message}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="input-label">Email Address (Read-only)</label>
                  <div className="relative">
                    <input type="email" disabled className="medical-input !pr-11 bg-slate-50 border-transparent text-slate-400 cursor-not-allowed" {...registerProfile('email')} />
                    <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  </div>
                </div>
                <div>
                  <label className="input-label">Phone Number</label>
                  <div className="relative">
                    <input type="text" className="medical-input !pl-11" {...registerProfile('phone', { required: 'Required' })} />
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                  {profileErrors.phone && <span className="text-xs font-bold text-red-500 mt-1">{profileErrors.phone.message}</span>}
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button type="submit" disabled={profileLoading} className="btn-primary flex items-center gap-2">
                  {profileLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Password */}
          <div className="premium-card p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-slate-800" />
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-slate-800" /> Security Credentials
            </h2>
            {passwordSuccess && <div className="alert-success mb-6 flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> Password updated successfully.</div>}
            {passwordError && <div className="alert-error mb-6 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> {passwordError}</div>}
            
            <form onSubmit={handlePasswordSubmit(onUpdatePassword)} className="space-y-5">
              <div>
                <label className="input-label">Current Password</label>
                <input type="password" placeholder="••••••••" className="medical-input" {...registerPassword('currentPassword', { required: 'Required' })} />
                {passwordErrors.currentPassword && <span className="text-xs font-bold text-red-500 mt-1">{passwordErrors.currentPassword.message}</span>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="input-label">New Password</label>
                  <input type="password" placeholder="Min 8 characters" className="medical-input" {...registerPassword('newPassword', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' }})} />
                  {passwordErrors.newPassword && <span className="text-xs font-bold text-red-500 mt-1">{passwordErrors.newPassword.message}</span>}
                </div>
                <div>
                  <label className="input-label">Confirm Password</label>
                  <input type="password" placeholder="Match new password" className="medical-input" {...registerPassword('confirmPassword', { required: 'Required', validate: (val) => val === newPasswordVal || 'Passwords mismatch' })} />
                  {passwordErrors.confirmPassword && <span className="text-xs font-bold text-red-500 mt-1">{passwordErrors.confirmPassword.message}</span>}
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button type="submit" disabled={passwordLoading} className="btn-secondary bg-slate-800 text-white hover:bg-slate-900 flex items-center gap-2">
                  {passwordLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
