import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const Sidebar = ({ userRole }) => {
  const location = useLocation();
  const { state: themeState } = useTheme();
  const { state: authState } = useAuth();
  const userName = authState.user?.name || userRole;

  const menuItems = {
    admin: [
      { name: 'Dashboard', path: '/', icon: 'grid' },
      { name: 'Leads', path: '/leads', icon: 'user-group' },
      { name: 'Dealers', path: '/dealers', icon: 'building' },
      { name: 'Orders', path: '/orders', icon: 'shopping-cart' },
      { name: 'Payments', path: '/payments', icon: 'cash' },
      { name: 'Tickets', path: '/tickets', icon: 'ticket' },
      { name: 'Trash Bin', path: '/trash', icon: 'trash' },
      { name: 'Settings', path: '/settings', icon: 'settings' },
    ],
    dealer: [
      { name: 'Dashboard', path: '/dealer', icon: 'grid' },
      { name: 'My Leads', path: '/dealer/leads', icon: 'user-group' },
      { name: 'My Orders', path: '/dealer/orders', icon: 'shopping-cart' },
      { name: 'Payments', path: '/dealer/payments', icon: 'cash' },
      { name: 'Tickets', path: '/dealer/tickets', icon: 'ticket' },
    ],
    sales: [
      { name: 'Dashboard', path: '/sales', icon: 'grid' },
      { name: 'My Leads', path: '/sales/leads', icon: 'user-group' },
      { name: 'My Orders', path: '/sales/orders', icon: 'shopping-cart' },
      { name: 'My Tickets', path: '/sales/tickets', icon: 'ticket' },
    ],
  };

  const icons = {
    'grid': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
    'trash': (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    ),
    'user-group': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 009.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    'building': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 4h1m-1 4h1m-5 4h1m-1 4h1" />
      </svg>
    ),
    'shopping-cart': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    ),
    'cash': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    'ticket': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
      </svg>
    ),
    'settings': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.572c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.572-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.572c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    'search': (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  };

  const roleMenu = menuItems[userRole] || [];

  const isActive = (path) => {
    if (path === '/' || path === '/dealer' || path === '/sales') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const roleColors = {
    admin: 'from-indigo-600 to-cyan-500',
    dealer: 'from-purple-600 to-pink-500',
    sales: 'from-green-600 to-teal-500',
  };

  const roleGradient = roleColors[userRole] || roleColors.admin;

  return (
    <div
      className="fixed inset-y-0 left-0 z-40 w-64 flex flex-col md:static"
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a1f3a 50%, #0f172a 100%)',
        borderRight: '1px solid rgba(99, 102, 241, 0.15)',
        transform: themeState.sidebarOpen ? 'translateX(0)' : undefined,
      }}
    >
      {/* Logo */}
      <div className="flex items-center px-5 h-16 border-b" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
        <div className="h-14 w-14 flex items-center justify-center relative -left-3 mr-0">
          <DotLottieReact
            src="https://lottie.host/86074d4e-be78-4a95-b324-3c191d03de57/0rykFTgQeg.lottie"
            loop
            autoplay
          />
        </div>
        <div>
          <span className="text-base font-800 text-white" style={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
            Tech <span style={{ background: 'linear-gradient(135deg, #818cf8, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fanatics</span>
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            {icons.search}
          </div>
          <input
            type="text"
            placeholder="Quick search..."
            className="block w-full pl-10 pr-3 py-2 rounded-lg text-sm"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(99,102,241,0.2)',
              color: '#94a3b8',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        <p className="px-3 pt-2 pb-1 text-xs font-700 text-slate-500 uppercase tracking-widest" style={{ fontWeight: 700 }}>Main Menu</p>
        {roleMenu.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`sidebar-nav-link ${isActive(item.path) ? 'active' : ''}`}
          >
            <span className="flex-shrink-0">{icons[item.icon]}</span>
            <span>{item.name}</span>
            {isActive(item.path) && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
            )}
          </Link>
        ))}
      </nav>

      {/* User Profile Bottom */}
      <div className="px-4 py-4 border-t" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${roleGradient} flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0`}>
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{userName}</p>
            <p className="text-xs text-slate-500 capitalize">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
