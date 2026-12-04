
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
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
      title="Change your password"
      description="Update your account password. You will need to sign in again after changing it."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="currentPassword"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Current password
          </label>

          <div className="relative">
            <input
              id="currentPassword"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter your current password"
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
            />

            <button
              type="button"
              onClick={() => setShowPasswords((visible) => !visible)}
              aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-500 hover:text-stone-800"
            >
              {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {validationErrors.currentPassword && (
            <p className="mt-1.5 text-xs text-red-600">
              {validationErrors.currentPassword}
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

          <input
            id="newPassword"
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="At least 10 characters"
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />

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
            type={showPasswords ? 'text' : 'password'}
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

          {mutation.isPending ? 'Updating...' : 'Change password'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone-600">
        <Link
          to="/"
          className="font-semibold text-amber-800 hover:text-amber-950"
        >
          Back to home
        </Link>
      </p>
    </AuthLayout>
  )
}
