
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'

import { ApiError } from '../../../lib/api/errors'
import { AuthLayout } from '../components/auth-layout'
import { useLogin } from '../hooks/use-auth'
import { loginSchema } from '../schemas/auth.schemas'

export function LoginPage() {
  const navigate = useNavigate()
  const loginMutation = useLogin()
  const location = useLocation()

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

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationErrors({})

    const result = loginSchema.safeParse({ email, password })

    if (!result.success) {
      const errors: Record<string, string> = {}

      for (const issue of result.error.issues) {
        const field = String(issue.path[0])
        errors[field] ??= issue.message
      }

      setValidationErrors(errors)
      return
    }

    loginMutation.mutate(result.data, {
      onSuccess: () => navigate(destination, { replace: true }),
    })
  }

  const apiError = loginMutation.error
  const errorMessage =
    apiError instanceof ApiError
      ? apiError.message
      : apiError instanceof Error
        ? apiError.message
        : null

  const inputClass =
    'w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10'

  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in to access your account and continue exploring."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-semibold text-stone-700"
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />

          {validationErrors.email && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="password"
              className="text-xs font-semibold text-stone-700"
            >
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-earth-700 transition hover:text-brand-800"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-400 transition hover:text-brand-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {validationErrors.password && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.password}
            </p>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}
          {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Don't have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-earth-700 transition hover:text-brand-800"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
