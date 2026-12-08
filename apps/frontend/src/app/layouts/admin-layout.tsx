
import { useState } from "react";
import {
  ArrowLeft,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Tags,
  Users,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useSession } from "../../features/auth/hooks/use-session";
import { useLogout } from "../../features/auth/hooks/use-auth";

type NavigationItem = {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
};

type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

const navigationGroups: NavigationGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        to: "/admin",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    label: "Catalog management",
    items: [
      {
        label: "Products",
        to: "/admin/products",
        icon: Package,
      },
      {
        label: "Categories",
        to: "/admin/categories",
        icon: Tags,
      },
      {
        label: "Artisans",
        to: "/admin/artisans",
        icon: Users,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Inventory",
        to: "/admin/inventory",
        icon: Boxes,
      },
    ],
  },
];

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useSession();
  const logout = useLogout();
  const navigate = useNavigate();

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        navigate("/login", { replace: true });
      },
    });
  }

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Admin";

  function renderNavigation() {
    return navigationGroups.map((group) => (
      <div key={group.label}>
        <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
          {group.label}
        </p>

        <nav className="space-y-1">
          {group.items.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-900 !text-white shadow-sm"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              <ChevronRight
                size={16}
                className="ml-auto opacity-50"
              />
            </NavLink>
          ))}
        </nav>
      </div>
    ));
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-white lg:flex lg:flex-col">
        <div className="border-b border-stone-100 px-7 py-7">
          <NavLink to="/" className="block">
            <span className="text-2xl font-serif font-semibold tracking-wide text-brand-900">
              HimaCraft
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">
              Administration
            </span>
          </NavLink>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {renderNavigation()}
        </div>

        <div className="border-t border-stone-100 p-5">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <ArrowLeft size={18} />
            Back to storefront
          </NavLink>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-stone-200 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-stone-600 transition hover:bg-stone-100 lg:hidden"
              aria-label={
                mobileMenuOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div>
              <p className="text-sm font-semibold text-stone-900">
                Admin workspace
              </p>
              <p className="hidden text-xs text-stone-500 sm:block">
                Manage your HimaCraft store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-stone-800">
                {fullName}
              </p>
              <p className="text-xs text-stone-500">
                {user?.role}
              </p>
            </div>

            <div
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-900"
              aria-hidden="true"
            >
              {user?.firstName?.charAt(0).toUpperCase() ?? "A"}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">
                {logout.isPending ? "Signing out..." : "Sign out"}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <div className="border-b border-stone-200 bg-white px-4 py-5 lg:hidden">
            <div className="space-y-6">{renderNavigation()}</div>

            <NavLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-stone-500 hover:bg-stone-100"
            >
              <ArrowLeft size={18} />
              Back to storefront
            </NavLink>
          </div>
        )}

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
