import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { Lock, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || '';
  const tokenParam = searchParams.get('token') || '';

  const [email, setEmail] = useState(emailParam);
  const [token, setToken] = useState(tokenParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Keep state in sync if query parameters load after initialization
  useEffect(() => {
    if (emailParam) setEmail(emailParam);
    if (tokenParam) setToken(tokenParam);
  }, [emailParam, tokenParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !token || !newPassword) {
      toast.error('All fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', {
        email,
        token,
        newPassword
      });
      setSuccess(true);
      toast.success('Password updated successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white/80 backdrop-blur-lg border border-gray-100 rounded-3xl p-8 shadow-2xl max-w-md w-full relative overflow-hidden">
        {/* Decorative subtle background bubbles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-200/50 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-200/50 rounded-full blur-3xl -z-10" />

        {!success ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-gray-800 tracking-tight mb-2">Reset Password</h2>
              <p className="text-gray-500 text-sm">Enter your new security password details</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email (Disabled, pre-loaded) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-gray-100 border border-gray-200 text-gray-400 rounded-2xl py-3 px-4 text-sm outline-none cursor-not-allowed"
                />
              </div>

              {/* Reset Token */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Reset Verification Token</label>
                <input
                  type="text"
                  placeholder="Enter token from console logs"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 rounded-2xl py-3 px-4 text-sm outline-none transition-all"
                  required
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                    required
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black text-gray-800 tracking-tight">Password Reset Complete!</h2>
            <p className="text-gray-500 text-xs max-w-sm mx-auto">
              Your password has been successfully updated. You can now sign in with your new password.
            </p>

            <button
              onClick={() => navigate('/login')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-purple-100 transition-all block mt-6"
            >
              Sign In Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
