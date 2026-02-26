import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
    }`;

  return (
    <div className="min-h-screen bg-slate-50/80">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/80 shadow-soft">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex justify-between items-center h-14">
          <nav className="flex items-center gap-1">
            <NavLink to="/" className="text-lg font-semibold text-slate-800 mr-4 tracking-tight">
              Auto Mail Plan
            </NavLink>
            <NavLink to="/" end className={linkClass}>
              Plans
            </NavLink>
            <NavLink to="/recipients" className={linkClass}>
              Recipients
            </NavLink>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 max-w-[180px] truncate" title={user?.email}>
              {user?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              className="btn-ghost text-slate-500"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
