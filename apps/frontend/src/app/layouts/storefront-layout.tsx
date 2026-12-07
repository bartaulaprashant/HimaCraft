
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useLogout } from "../../features/auth/hooks/use-auth";
import { useSession } from "../../features/auth/hooks/use-session";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `group relative py-2 text-sm transition-colors duration-200 ${
    isActive
      ? "font-semibold text-brand-800 after:scale-x-100"
      : "font-medium text-stone-600 hover:text-brand-800 after:scale-x-0 hover:after:scale-x-100"
  } after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-earth-600 after:transition-transform after:duration-200`;

export function StorefrontLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useSession();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        closeMobileMenu();
        navigate("/login");
      },
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      {/* Announcement */}
      <div className="bg-brand-900 px-4 py-2 text-center text-[11px] font-medium tracking-[0.12em] text-white sm:text-xs">
        CELEBRATING AUTHENTIC NEPALI CRAFTSMANSHIP
      </div>

      {/* Main navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            onClick={closeMobileMenu}
            aria-label="HimaCraft home"
            className="shrink-0 font-display text-[2rem] font-semibold leading-none tracking-tight text-brand-900"
          >
            Hima<span className="text-earth-600">Craft</span>
            <span className="ml-1 align-top font-sans text-[9px] font-medium tracking-[0.2em] text-stone-500">
              NEPAL
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-9 md:flex"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/products" className={navLinkClass}>
              Shop all
            </NavLink>

            <NavLink to="/categories" className={navLinkClass}>
              Collections
            </NavLink>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            {user?.role === "CUSTOMER" && (
              <>
                <Link
                  to="/wishlist"
                  aria-label="Wishlist"
                  title="Wishlist"
                  className="text-stone-600 transition-colors hover:text-earth-600"
                >
                  <Heart size={20} strokeWidth={1.6} />
                </Link>

                <Link
                  to="/cart"
                  aria-label="Shopping cart"
                  title="Shopping cart"
                  className="text-stone-600 transition-colors hover:text-earth-600"
                >
                  <ShoppingBag size={20} strokeWidth={1.6} />
                </Link>
              </>
            )}

            {user ? (
              <>
                {user.role === "CUSTOMER" ? (
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-sm font-medium text-stone-700 transition-colors hover:text-brand-700"
                  >
                    <UserRound size={17} strokeWidth={1.7} />
                    <span>{user.firstName}</span>
                  </Link>
                ) : (
                  <Link
                    to="/admin/products"
                    className="text-sm font-semibold text-brand-700 transition-colors hover:text-brand-900"
                  >
                    Admin workspace
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 transition-all hover:border-brand-700 hover:bg-brand-50 hover:text-brand-800 disabled:opacity-50"
                >
                  <LogOut size={15} />
                  {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-stone-700 transition-colors hover:text-brand-700"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold !text-white transition-all hover:bg-brand-800"
                >
                  Create account
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="rounded-lg p-2 text-stone-700 transition-colors hover:bg-stone-100 md:hidden"
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-stone-200 bg-white px-5 py-5 shadow-lg md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              <NavLink
                to="/"
                end
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `border-b border-stone-100 py-3 text-sm transition-colors ${
                    isActive
                      ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                      : "text-stone-600 hover:bg-stone-50"
                  }`
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/products"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `border-b border-stone-100 py-3 text-sm transition-colors ${
                    isActive
                      ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                      : "text-stone-600 hover:bg-stone-50"
                  }`
                }
              >
                Shop all
              </NavLink>

              <NavLink
                to="/categories"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `border-b border-stone-100 py-3 text-sm transition-colors ${
                    isActive
                      ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                      : "text-stone-600 hover:bg-stone-50"
                  }`
                }
              >
                Collections
              </NavLink>

              {user?.role === "CUSTOMER" && (
                <>
                  <NavLink
                    to="/wishlist"
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `border-b border-stone-100 py-3 text-sm transition-colors ${
                        isActive
                          ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                          : "text-stone-600 hover:bg-stone-50"
                      }`
                    }
                  >
                    Wishlist
                  </NavLink>

                  <NavLink
                    to="/cart"
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `border-b border-stone-100 py-3 text-sm transition-colors ${
                        isActive
                          ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                          : "text-stone-600 hover:bg-stone-50"
                      }`
                    }
                  >
                    Shopping cart
                  </NavLink>

                  <NavLink
                    to="/profile"
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `border-b border-stone-100 py-3 text-sm transition-colors ${
                        isActive
                          ? "border-l-2 border-l-earth-600 bg-brand-50 pl-3 font-semibold text-brand-800"
                          : "text-stone-600 hover:bg-stone-50"
                      }`
                    }
                  >
                    My account
                  </NavLink>
                </>
              )}

              {user && user.role !== "CUSTOMER" && (
                <Link
                  to="/admin/products"
                  onClick={closeMobileMenu}
                  className="border-b border-stone-100 py-3 text-sm font-semibold text-brand-700"
                >
                  Admin workspace
                </Link>
              )}

              <div className="flex flex-wrap gap-3 pt-5">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="flex items-center gap-2 text-sm font-semibold text-earth-700 disabled:opacity-50"
                  >
                    <LogOut size={16} />
                    {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMobileMenu}
                      className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700"
                    >
                      Sign in
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMobileMenu}
                      className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white"
                    >
                      Create account
                    </Link>
                  </>
                )}
              </div>

              {logoutMutation.isError && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  Unable to sign out. Please try again.
                </p>
              )}
            </nav>
          </div>
        )}

        {logoutMutation.isError && !mobileMenuOpen && (
          <p
            role="alert"
            className="border-t border-red-100 bg-red-50 px-5 py-2 text-center text-xs text-red-700"
          >
            Unable to sign out. Please try again.
          </p>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-brand-900 text-stone-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link
              to="/"
              className="font-display text-4xl font-semibold tracking-tight text-white"
            >
              Hima<span className="text-earth-400">Craft</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-stone-400">
              Celebrating the beauty of Nepali craftsmanship through
              thoughtfully made Pashmina and handmade treasures.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-medium text-white">
              Explore
            </h2>

            <div className="mt-5 flex flex-col gap-3 text-sm text-stone-400">
              <Link to="/products" className="transition-colors hover:text-white">
                Shop all
              </Link>
              <Link to="/categories" className="transition-colors hover:text-white">
                Collections
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-medium text-white">
              Your account
            </h2>

            <div className="mt-5 flex flex-col gap-3 text-sm text-stone-400">
              <Link to="/profile" className="transition-colors hover:text-white">
                My profile
              </Link>
              <Link to="/wishlist" className="transition-colors hover:text-white">
                Wishlist
              </Link>
              <Link to="/cart" className="transition-colors hover:text-white">
                Shopping cart
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>© {new Date().getFullYear()} HimaCraft. All rights reserved.</p>
            <p>Made with care in Nepal.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
