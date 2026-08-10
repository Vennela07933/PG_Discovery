import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Lock, Phone, GraduationCap, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('TENANT'); // TENANT, OWNER
  const [collegeName, setCollegeName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password || !phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    const result = await register(fullName, email, password, role, phone, role === 'TENANT' ? collegeName : '');
    setLoading(false);

    if (result.success) {
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white/80 backdrop-blur-lg border border-gray-100 rounded-3xl p-8 shadow-2xl max-w-md w-full relative overflow-hidden">
        {/* Decorative subtle background bubbles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-200/50 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-200/50 rounded-full blur-3xl -z-10" />

        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gray-800 tracking-tight mb-2">Create Account</h2>
          <p className="text-gray-500 text-sm">Join the largest student housing community</p>
        </div>

        {/* Role Toggle Selector */}
        <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200 mb-6">
          <button
            type="button"
            onClick={() => setRole('TENANT')}
            className={`flex-1 py-3 text-center rounded-xl text-sm font-extrabold transition-all ${
              role === 'TENANT'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            I'm a Student (Tenant)
          </button>
          <button
            type="button"
            onClick={() => setRole('OWNER')}
            className={`flex-1 py-3 text-center rounded-xl text-sm font-extrabold transition-all ${
              role === 'OWNER'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            I'm an Owner (Hostel)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* College Name (Only for Tenants) */}
          {role === 'TENANT' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">College / University</label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="e.g. PES University"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1 pl-1">Password</label>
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
                Create Account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center pt-6 border-t border-gray-50">
          <p className="text-gray-500 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-600 font-bold hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
