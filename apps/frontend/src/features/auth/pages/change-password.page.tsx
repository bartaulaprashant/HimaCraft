
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { ApiError } from '../../../lib/api/errors'
import { AuthLayout } from '../components/auth-layout'
import { useChangePassword } from '../hooks/use-auth'
import { changePasswordSchema } from '../schemas/auth.schemas'

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const mutation = useChangePassword()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationErrors({})

    const result = changePasswordSchema.safeParse({
      currentPassword,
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

    if (result.success) {
      mutation.mutate(result.data, {
        onSuccess: () => {
          navigate('/login', {
            replace: true,
            state: {
              message: 'Password changed successfully. Please log in again.',
            },
          })
        },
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
      title="Update your password"
      description="Keep your account secure with a strong password. You'll need to sign in again after making this change."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-earth-200 bg-earth-50 text-earth-700">
          <ShieldCheck size={23} />
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 px-4 py-3">
          <div className="flex items-start gap-3">
            <LockKeyhole
              size={18}
              className="mt-0.5 shrink-0 text-earth-700"
            />
            <p className="text-xs leading-5 text-stone-600">
              For your protection, confirm your current password before
              choosing a new one.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="currentPassword"
            className="mb-2 block text-sm font-semibold text-stone-800"
          >
            Current password
          </label>

          <div className="relative">
            <KeyRound
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
            />

            <input
              id="currentPassword"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter your current password"
              aria-invalid={Boolean(validationErrors.currentPassword)}
              className="w-full rounded-lg border border-stone-300 bg-white py-3.5 pl-11 pr-12 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
            />

            <button
              type="button"
              onClick={() => setShowPasswords((visible) => !visible)}
              aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-400 transition hover:text-stone-800"
            >
              {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {validationErrors.currentPassword && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.currentPassword}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="mb-2 block text-sm font-semibold text-stone-800"
          >
            New password
          </label>

          <input
            id="newPassword"
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="At least 10 characters"
            aria-invalid={Boolean(validationErrors.newPassword)}
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />

          {validationErrors.newPassword && (
            <p className="mt-2 text-xs text-red-600">
              {validationErrors.newPassword}
            </p>
          )}

          <p className="mt-2 text-xs text-stone-500">
            Use at least 10 characters.
          </p>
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
            type={showPasswords ? 'text' : 'password'}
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

          {mutation.isPending ? 'Updating password...' : 'Update password'}
        </button>
      </form>

      <div className="mt-8 border-t border-stone-200 pt-6">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-sm font-semibold text-amber-800 transition hover:text-amber-950"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>
    </AuthLayout>
  )
}
