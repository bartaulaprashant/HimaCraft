import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSession, useSessionActions } from '../../features/auth/hooks/use-session'
import type { UserRole } from '../../features/auth/types/auth.types'

interface RouteGuardProps {
  children: ReactNode
}

interface RequireAuthProps extends RouteGuardProps {
  allowedRoles?: readonly UserRole[]
}

function SessionChecking() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50">
      <p className="text-sm text-stone-500">Checking your session...</p>
    </main>
  )
}

function SessionError() {
  const { error } = useSession()
  const { refreshUser } = useSessionActions()

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <div className="w-full max-w-md text-center">
        <h1 className="text-xl font-semibold text-stone-900">
          Unable to verify your session
        </h1>

        <p className="mt-3 text-sm text-stone-600">
          {error instanceof Error
            ? error.message
            : 'Something went wrong while checking your account.'}
        </p>

        <button
          type="button"
          onClick={() => void refreshUser()}
          className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Try again
        </button>
      </div>
    </main>
  )
}

export function RequireAuth({
  children,
  allowedRoles,
}: RequireAuthProps) {
  const location = useLocation()
  const { user, status } = useSession()

  if (status === 'checking') {
    return <SessionChecking />
  }

  if (status === 'error') {
    return <SessionError />
  }

  if (status === 'unauthenticated' || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-stone-900">
            Access denied
          </h1>

          <p className="mt-3 text-sm text-stone-600">
            You don't have permission to access this page.
          </p>

          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Return home
          </Link>
        </div>
      </main>
    )
  }

  return children
}

export function GuestOnly({ children }: RouteGuardProps) {
  const location = useLocation()
  const { status } = useSession()

  if (status === 'checking') {
    return <SessionChecking />
  }

  if (status === 'error') {
    return <SessionError />
  }

  if (status === 'authenticated') {
    const redirectTo = (
      location.state as {
        from?: {
          pathname?: string
          search?: string
          hash?: string
        }
      } | null
    )?.from

    const destination =
      redirectTo?.pathname?.startsWith('/') &&
      !redirectTo.pathname.startsWith('//')
        ? `${redirectTo.pathname}${redirectTo.search ?? ''}${redirectTo.hash ?? ''}`
        : '/'

    return <Navigate to={destination} replace />
  }

  return children
}