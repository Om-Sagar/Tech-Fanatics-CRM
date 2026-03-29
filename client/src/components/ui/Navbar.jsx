import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const Navbar = () => {
  const { state: authState, dispatch } = useAuth();
  const { state: themeState, dispatch: themeDispatch } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.clear();
    navigate('/login');
  };

  const userRole = authState.user?.role;
  const userName = authState.user?.name || 'User';

  const navLinks = [
    { name: 'Dashboard', path: '/', exact: true },
    { name: 'Leads', path: '/leads' },
    { name: 'Dealers', path: '/dealers' },
    { name: 'Orders', path: '/orders' },
    { name: 'Payments', path: '/payments' },
    { name: 'Tickets', path: '/tickets' },
  ];

  const dealerNavLinks = [
    { name: 'Dashboard', path: '/dealer' },
    { name: 'My Leads', path: '/dealer/leads' },
    { name: 'My Orders', path: '/dealer/orders' },
    { name: 'Payments', path: '/dealer/payments' },
  ];

  const salesNavLinks = [
    { name: 'Dashboard', path: '/sales' },
    { name: 'My Leads', path: '/sales/leads' },
    { name: 'My Orders', path: '/sales/orders' },
    { name: 'Tickets', path: '/sales/tickets' },
  ];

  const activeLinks = userRole === 'admin' ? navLinks : userRole === 'dealer' ? dealerNavLinks : salesNavLinks;

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.path;
    return location.pathname.startsWith(link.path);
  };

  const roleInitial = userName.charAt(0).toUpperCase();
  const roleColors = {
    admin: 'from-indigo-500 to-cyan-400',
    dealer: 'from-purple-500 to-pink-400',
    sales: 'from-green-500 to-teal-400',
  };
  const avatarGradient = roleColors[userRole] || roleColors.admin;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="h-10 w-10 flex items-center justify-center relative -left-1">
              <DotLottieReact
                src="https://lottie.host/86074d4e-be78-4a95-b324-3c191d03de57/0rykFTgQeg.lottie"
                loop
                autoplay
              />
            </div>
            <span
              className="text-lg font-black text-slate-900 dark:text-white"
              style={{ fontWeight: 900, letterSpacing: '-0.03em' }}
            >
              Tech{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Fanatics
              </span>
            </span>
          </Link>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              id="dark-mode-toggle"
              onClick={() => themeDispatch({ type: 'TOGGLE_THEME' })}
              className="p-2.5 rounded-xl transition-all duration-200"
              style={{
                background: themeState.darkMode ? 'rgba(99,102,241,0.1)' : 'rgba(0,0,0,0.04)',
                color: themeState.darkMode ? '#818cf8' : '#64748b',
              }}
              aria-label="Toggle dark mode"
            >
              {themeState.darkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* User Info */}
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 transition-colors duration-200">
              <div
                className={`h-8 w-8 rounded-lg bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white font-bold text-sm shadow`}
              >
                {roleInitial}
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight">{userName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize leading-tight">{userRole}</p>
              </div>
            </div>

            {/* Logout */}
            <button
              id="logout-btn"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl transition-all duration-200"
              style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur transition-colors duration-200">
        <div className="px-4 sm:px-6">
          <div className="flex space-x-1 overflow-x-auto no-scrollbar py-2">
            {activeLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link)
                    ? 'bg-indigo-50/80 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
