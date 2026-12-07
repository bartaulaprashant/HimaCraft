
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from 'lucide-react'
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

    if (result.data) {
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
      title="Create a new password"
      description="Verify your email with the six-digit code we sent and choose a new password for your account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-earth-200 bg-earth-50 text-earth-700">
          <ShieldCheck size={23} />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-stone-800"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
            />

            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(validationErrors.email)}
              className="w-full rounded-lg border border-stone-300 bg-white py-3.5 pl-11 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
            />
          </div>

          {validationErrors.email && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="otp"
              className="block text-sm font-semibold text-stone-800"
            >
              Verification code
            </label>

            <span className="text-[10px] font-semibold uppercase tracking-wider text-earth-700">
              6 digits
            </span>
          </div>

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
            placeholder="000000"
            aria-invalid={Boolean(validationErrors.otp)}
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3.5 text-center text-lg font-semibold tracking-[0.5em] text-stone-900 outline-none transition placeholder:text-stone-300 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />

          {validationErrors.otp && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.otp}
            </p>
          )}

          <p className="mt-2 text-xs text-stone-500">
            Enter the code sent to your registered email.
          </p>
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="mb-2 block text-sm font-semibold text-stone-800"
          >
            New password
          </label>

          <div className="relative">
            <KeyRound
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
            />

            <input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="At least 10 characters"
              aria-invalid={Boolean(validationErrors.newPassword)}
              className="w-full rounded-lg border border-stone-300 bg-white py-3.5 pl-11 pr-12 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-400 transition hover:text-stone-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {validationErrors.newPassword && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.newPassword}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold text-stone-800"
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
            aria-invalid={Boolean(validationErrors.confirmPassword)}
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />

          {validationErrors.confirmPassword && (
            <p className="mt-2 text-xs text-red-600">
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
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}

          {mutation.isPending ? 'Resetting password...' : 'Reset password'}
        </button>
      </form>

      <div className="mt-8 border-t border-stone-200 pt-6">
        <Link
          to="/forgot-password"
          className="flex items-center justify-center gap-2 text-sm font-semibold text-amber-800 transition hover:text-amber-950"
        >
          <ArrowLeft size={16} />
          Request a new reset code
        </Link>
      </div>
    </AuthLayout>
  )
}
