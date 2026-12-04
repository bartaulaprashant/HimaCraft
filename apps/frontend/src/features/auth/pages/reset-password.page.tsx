import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { ApiError } from '../../../lib/api/errors'
import { AuthLayout } from '../components/auth-layout'
import { useResetPassword } from '../hooks/use-auth'
import { resetPasswordSchema } from '../schemas/auth.schemas'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const mutation = useResetPassword()

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationErrors({})

    const result = resetPasswordSchema.safeParse({
      email,
      otp,
      newPassword,
    })

    const errors: Record<string, string> = {}

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0])
        errors[field] ??= issue.message
      }
    }

    if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    if(result.data){
        mutation.mutate(result.data, {
          onSuccess: () => navigate('/login', { replace: true }),
        })
    }
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your email, the six-digit code we sent you, and your new password."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-stone-700"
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
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />
          {validationErrors.email && (
            <p className="mt-1.5 text-xs text-red-600">
              {validationErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="otp"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Six-digit reset code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
            }
            placeholder="123456"
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm tracking-[0.3em] outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />
          {validationErrors.otp && (
            <p className="mt-1.5 text-xs text-red-600">
              {validationErrors.otp}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="At least 10 characters"
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-500 hover:text-stone-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {validationErrors.newPassword && (
            <p className="mt-1.5 text-xs text-red-600">
              {validationErrors.newPassword}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter your new password again"
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />
          {validationErrors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-600">
              {validationErrors.confirmPassword}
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
          disabled={mutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}
          {mutation.isPending ? 'Resetting...' : 'Reset password'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone-600">
        <Link
          to="/forgot-password"
          className="font-semibold text-amber-800 hover:text-amber-950"
        >
          Request a new reset code
        </Link>
      </p>
    </AuthLayout>
  )
}