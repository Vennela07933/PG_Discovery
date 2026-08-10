import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import HomePage from './pages/HomePage';
import ListingsPage from './pages/ListingsPage';
import ListingDetailPage from './pages/ListingDetailPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import TenantInquiriesPage from './pages/TenantInquiriesPage';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import { Building2, Compass, LogIn, LogOut, LayoutDashboard, UserCheck, Menu, X, FileText } from 'lucide-react';

// Route protection for PG Owners / Admins
function ProtectedOwnerRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || (user.role !== 'OWNER' && user.role !== 'ADMIN')) {
    return (
      <div className="text-center py-20 px-4">
        <h2 className="text-2xl font-black text-gray-800 mb-2">Access Denied</h2>
        <p className="text-gray-500 text-sm mb-6">Only registered hostel owners can access this portal.</p>
        <Link to="/login" className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl">
          Sign In as Owner
        </Link>
      </div>
    );
  }
  return children;
}

function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
            <div className="bg-purple-600 text-white p-2 rounded-xl">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-black text-gray-800 text-lg tracking-tight">PG Discovery</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/listings"
              className={`flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase ${
                isActive('/listings') ? 'text-purple-600' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Compass className="w-4 h-4" />
              Explore PGs
            </Link>

            {user && (user.role === 'OWNER' || user.role === 'ADMIN') && (
              <Link
                to="/owner-dashboard"
                className={`flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase ${
                  isActive('/owner-dashboard') ? 'text-purple-600' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Owner Portal
              </Link>
            )}

            {user && user.role === 'TENANT' && (
              <Link
                to="/my-inquiries"
                className={`flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase ${
                  isActive('/my-inquiries') ? 'text-purple-600' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                My Inquiries
              </Link>
            )}

            <span className="h-4 w-px bg-gray-200" />

            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <img
                    src={user.profilePicUrl}
                    alt=""
                    className="w-8 h-8 rounded-full border border-purple-100 bg-purple-50"
                  />
                  <div className="text-left">
                    <p className="text-[11px] font-black text-gray-800 leading-none">{user.fullName}</p>
                    <p className="text-[9px] font-bold text-gray-400 leading-none mt-0.5 uppercase">{user.role}</p>
                  </div>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-500 p-2 rounded-xl hover:bg-gray-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-xs font-extrabold text-gray-600 hover:text-purple-600 px-3 py-2 transition-colors flex items-center gap-1"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold px-4.5 py-2.5 rounded-xl transition-all shadow-md shadow-purple-100 active:scale-95"
                >
                  List Your PG
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-xl"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-50 bg-white/95 backdrop-blur-md py-4 px-6 flex flex-col gap-4 shadow-inner">
          <Link
            to="/listings"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-extrabold text-gray-600 hover:text-purple-600"
          >
            Explore PGs
          </Link>
          
          {user && (user.role === 'OWNER' || user.role === 'ADMIN') && (
            <Link
              to="/owner-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-extrabold text-gray-600 hover:text-purple-600"
            >
              Owner Portal
            </Link>
          )}

          {user && user.role === 'TENANT' && (
            <Link
              to="/my-inquiries"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-extrabold text-gray-600 hover:text-purple-600"
            >
              My Inquiries
            </Link>
          )}

          <hr className="border-gray-100" />

          {user ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <img src={user.profilePicUrl} alt="" className="w-8 h-8 rounded-full bg-purple-50" />
                <div>
                  <p className="text-xs font-bold text-gray-800">{user.fullName}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">{user.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-center bg-red-50 text-red-600 text-xs font-bold py-2.5 rounded-xl border border-red-100"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center border border-gray-200 text-gray-600 text-xs font-extrabold py-2.5 rounded-xl"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center bg-purple-600 text-white text-xs font-extrabold py-2.5 rounded-xl shadow-md"
              >
                List Your PG
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50/50 flex flex-col justify-between font-sans">
          <div>
            <Navigation />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/listings" element={<ListingsPage />} />
              <Route path="/listings/:id" element={<ListingDetailPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected Owner Dashboard Route */}
              <Route
                path="/owner-dashboard"
                element={
                  <ProtectedOwnerRoute>
                    <OwnerDashboardPage />
                  </ProtectedOwnerRoute>
                }
              />
              
              <Route path="/my-inquiries" element={<TenantInquiriesPage />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Routes>
          </div>
          
          {/* Global Footer */}
          <footer className="bg-white border-t border-gray-100 py-6 text-center text-xs text-gray-400 font-semibold uppercase tracking-wider">
            &copy; {new Date().getFullYear()} PG Discovery Platform. Built for Students and Owners.
          </footer>
        </div>
        
        {/* Toast Notification handler */}
        <Toaster position="bottom-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </Router>
  );
}
