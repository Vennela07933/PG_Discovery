import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Mail, Loader2, ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/api/auth/forgot-password?email=${encodeURIComponent(email)}`);
      setSubmitted(true);
      toast.success('Mock email generated successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white/80 backdrop-blur-lg border border-gray-100 rounded-3xl p-8 shadow-2xl max-w-md w-full relative overflow-hidden">
        {/* Decorative subtle background bubbles */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-purple-200/50 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-200/50 rounded-full blur-3xl -z-10" />

        <div className="mb-6">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-purple-600 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>

        {!submitted ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-gray-800 tracking-tight mb-2">Forgot Password?</h2>
              <p className="text-gray-500 text-sm">Enter your email and we will simulate sending a password reset link.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5 pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Send Reset Link
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto border border-purple-200">
              <Mail className="w-8 h-8 animate-bounce" />
            </div>
            
            <h2 className="text-2xl font-black text-gray-800 tracking-tight">Mock Email Sent!</h2>
            
            <p className="text-gray-500 text-xs leading-relaxed max-w-sm mx-auto">
              We've simulated sending a password reset email. The reset link has been printed in the **backend Spring Boot console logs**.
            </p>

            <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 text-left space-y-2 mt-4">
              <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Backend Developer Instructions</span>
              <p className="text-[11px] text-gray-600 leading-normal">
                Check the console where you are running the backend (`mvn spring-boot:run`). Copy the generated reset URL (or simply click the link in your console logs) to navigate to the reset page.
              </p>
            </div>

            <button
              onClick={() => navigate('/login')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-purple-100 transition-all block mt-6"
            >
              Return to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
