import { Link, useNavigate } from "react-router-dom";
import { useLogout } from "../../auth/hooks/use-auth";
import { useSession, useSessionActions } from "../../auth/hooks/use-session";

export function HomePage() {
  const navigate = useNavigate();
  const { user, status, error } = useSession();
  const { refreshUser } = useSessionActions();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate("/login"),
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <section className="w-full max-w-xl text-center">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-amber-800">
          Nepali craftsmanship
        </p>

        <h1 className="text-5xl font-semibold tracking-tight text-stone-900">
          HimaCraft
        </h1>

        <p className="mt-4 text-stone-600">
          Discover authentic Pashmina and Nepali handicrafts.
        </p>
        <Link
          to="/categories"
          className="mt-6 inline-flex rounded-lg bg-amber-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-900"
        >
          Explore collections
        </Link>

        {status === "checking" && (
          <p className="mt-8 text-sm text-stone-500">
            Checking your session...
          </p>
        )}

        {status === "error" && (
          <div className="mt-8">
            <p className="text-sm text-red-700">
              {error instanceof Error
                ? error.message
                : "Unable to verify your session."}
            </p>

            <button
              type="button"
              onClick={() => void refreshUser()}
              className="mt-4 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Try again
            </button>
          </div>
        )}

        {status === "unauthenticated" && (
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to="/login"
              className="rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="rounded-lg border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
            >
              Create account
            </Link>
          </div>
        )}

        {status === "authenticated" && user && (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 text-left shadow-sm">
            <p className="text-sm text-stone-500">Signed in as</p>

            <h2 className="mt-1 text-xl font-semibold text-stone-900">
              {user.firstName} {user.lastName}
            </h2>

            <p className="mt-1 text-sm text-stone-600">{user.email}</p>

            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-amber-800">
              {user.role}
            </p>

            {user.role === "CUSTOMER" && (
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/cart"
                  className="inline-flex rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-900"
                >
                  View shopping cart
                </Link>

                <Link
                  to="/wishlist"
                  className="inline-flex rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
                >
                  My wishlist
                </Link>
              </div>
            )}

            {(user.role === "ADMIN" || user.role === "STAFF") && (
              <div className="mt-5">
                <Link
                  to="/admin/artisans"
                  className="inline-flex rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-900"
                >
                  Manage artisans
                </Link>
              </div>
            )}

            {logoutMutation.isError && (
              <p className="mt-4 text-sm text-red-700">
                {logoutMutation.error instanceof Error
                  ? logoutMutation.error.message
                  : "Unable to sign out."}
              </p>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logoutMutation.isPending ? "Signing out..." : "Sign out"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
