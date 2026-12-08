import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { FiHome, FiBox, FiServer, FiMail, FiLogOut, FiLock, FiSettings, FiEye, FiEyeOff } from 'react-icons/fi';
import { useSiteSettings } from '../../context/SiteContext';
import toast from 'react-hot-toast';
import {
  ADMIN_TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
  loginAdmin,
  verifyAdminToken,
} from '../../api/api';

const NAV_LINKS = [
  { path: '/admin',          icon: FiHome,     label: 'Dashboard', exact: true },
  { path: '/admin/projects', icon: FiBox,      label: 'Projects' },
  { path: '/admin/services', icon: FiServer,   label: 'Services' },
  { path: '/admin/messages', icon: FiMail,     label: 'Messages' },
  { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
];

const AdminLayout = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { settings } = useSiteSettings();

  useEffect(() => {
    let active = true;

    const validateSession = async () => {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      if (!token) {
        if (active) setCheckingAuth(false);
        return;
      }

      try {
        const res = await verifyAdminToken();
        if (active && res.data?.valid) {
          setIsAuthenticated(true);
          setAdminEmail(res.data.admin?.email || '');
        }
      } catch (err) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        if (active) {
          setIsAuthenticated(false);
          setAdminEmail('');
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    };

    validateSession();

    const handleSessionExpired = () => {
      setIsAuthenticated(false);
      setAdminEmail('');
      setPassword('');
      toast.error('Session expired. Please log in again.');
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      active = false;
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleSessionExpired);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return toast.error('Email and password are required');
    }

    setLoading(true);
    try {
      const res = await loginAdmin({ email: normalizedEmail, password });
      localStorage.setItem(ADMIN_TOKEN_KEY, res.data.token);
      setAdminEmail(res.data.admin?.email || normalizedEmail);
      setPassword('');
      setIsAuthenticated(true);
      toast.success(res.data?.message || 'Login successful!');
    } catch (err) {
      if (err.response) {
        toast.error(err.response.data?.message || 'Invalid email or password');
      } else if (err.code === 'ECONNABORTED') {
        toast.error('Request timed out. Please try again.');
      } else {
        toast.error('Cannot connect to server. Is the backend running?');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAuthenticated(false);
    setAdminEmail('');
    setPassword('');
    navigate('/admin');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 shadow-xl max-w-sm w-full border border-gray-100 text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiLock className="text-2xl text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin Login</h2>
          <p className="text-sm text-gray-500 mb-6">Sign in with your admin email and password.</p>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Admin Email</label>
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                autoComplete="email"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full justify-center disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6">
            <Link to="/" className="text-sm text-gray-400 hover:text-orange-500">← Back to Main Site</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col md:flex-row font-sans overflow-hidden">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#080f22] text-white flex flex-col flex-shrink-0 h-screen overflow-y-auto">
        <div className="p-6 border-b border-white/10 flex items-center gap-3 bg-white/5 flex-shrink-0">
          <img
            src={settings?.logo || '/logo.jpg'}
            alt="Logo"
            onError={(e) => { e.target.onerror = null; e.target.src = '/logo.jpg'; }}
            className="w-10 h-10 rounded-full border-2 border-orange-500/50 object-cover bg-white"
          />
          <div>
            <h1 className="font-bold tracking-wider text-sm">NEXORA ADMIN</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 ${
                  isActive ? 'bg-orange-500 text-white font-semibold' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <link.icon className="text-lg" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-white/5 hover:text-red-300 w-full transition-colors"
          >
            <FiLogOut className="text-lg" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-100 h-16 flex items-center px-8 flex-shrink-0">
          <div className="flex-1" />
          <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold uppercase">
              {(adminEmail || 'A')[0]}
            </span>
            {adminEmail || 'Admin User'}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 relative">
          <Outlet />
        </div>
      </main>

    </div>
  );
};

export default AdminLayout;
