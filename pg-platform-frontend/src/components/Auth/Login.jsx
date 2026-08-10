import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      toast.success('Logged in successfully!');
      
      // Load user to check role
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser?.role === 'OWNER' || storedUser?.role === 'ADMIN') {
        navigate('/owner-dashboard');
      } else {
        navigate('/listings');
      }
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white/80 backdrop-blur-lg border border-gray-100 rounded-3xl p-8 shadow-2xl max-w-md w-full relative overflow-hidden">
        {/* Decorative subtle background bubbles */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-purple-200/50 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-200/50 rounded-full blur-3xl -z-10" />

        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gray-800 tracking-tight mb-2">Welcome Back</h2>
          <p className="text-gray-500 text-sm">Find your perfect home-away-from-home</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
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

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-1.5 pl-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">Password</label>
              <Link to="/forgot-password" className="text-xs font-bold text-purple-600 hover:underline">Forgot?</Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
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
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-gray-50">
          <p className="text-gray-500 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple-600 font-bold hover:underline">
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
