import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  Camera,
  History,
  Package,
  TrendingUp,
  User,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { OfflineBanner } from '../components/ui/Primitives.tsx';

const DESKTOP_NAV = [
  { to: '/', label: 'Today', icon: CalendarDays, end: true },
  { to: '/scan', label: 'Scan', icon: Camera, end: false },
  { to: '/log', label: 'Log', icon: BookOpen, end: false },
  { to: '/products', label: 'Products', icon: Package, end: false },
  { to: '/history', label: 'History', icon: History, end: false },
  { to: '/progress', label: 'Progress', icon: TrendingUp, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
] as const;

export function AppLayout() {
  const online = useOnlineStatus();
  const location = useLocation();

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-56 lg:w-60 shrink-0 border-r border-border-subtle bg-bg-surface sticky top-0 h-dvh">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border-subtle">
          <img src="/icons/logo.png" alt="PlateRank" className="h-7 w-7 rounded-md shrink-0 object-cover" />
          <span className="font-semibold tracking-tight text-ink-primary whitespace-nowrap shrink-0">
            PlateRank
          </span>
        </div>
        <nav className="flex-1 p-3 space-y-1" aria-label="Primary navigation">
          {DESKTOP_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-bg-elevated text-accent-lime border border-border-subtle'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated/60 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {!online && <OfflineBanner />}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-24 md:pb-10">
          <div key={location.pathname} className="animate-pr-page">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Slim 5-Tab Mobile Bottom Navigation with Center Scan FAB */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border-subtle bg-bg-surface/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 items-end relative">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${
                isActive ? 'text-accent-lime' : 'text-ink-muted hover:text-ink-primary'
              }`
            }
          >
            <CalendarDays className="h-4 w-4 shrink-0" />
            <span>Today</span>
          </NavLink>

          <NavLink
            to="/log"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${
                isActive ? 'text-accent-lime' : 'text-ink-muted hover:text-ink-primary'
              }`
            }
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Log</span>
          </NavLink>

          <div className="flex justify-center">
            <NavLink
              to="/scan"
              aria-label="Scan plate, barcode, or packet"
              className={({ isActive }) =>
                `-mt-5 flex h-13 w-13 flex-col items-center justify-center rounded-2xl border shadow-lg transition-transform active:scale-95 ${
                  isActive
                    ? 'bg-accent-lime text-bg border-accent-lime'
                    : 'bg-accent-lime/95 text-bg border-bg-surface hover:bg-accent-lime'
                }`
              }
            >
              <Camera className="h-5 w-5" />
            </NavLink>
          </div>

          <NavLink
            to="/products"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${
                isActive ? 'text-accent-lime' : 'text-ink-muted hover:text-ink-primary'
              }`
            }
          >
            <Package className="h-4 w-4 shrink-0" />
            <span>Products</span>
          </NavLink>

          <NavLink
            to="/me"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${
                isActive ? 'text-accent-lime' : 'text-ink-muted hover:text-ink-primary'
              }`
            }
          >
            <User className="h-4 w-4 shrink-0" />
            <span>Me</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
