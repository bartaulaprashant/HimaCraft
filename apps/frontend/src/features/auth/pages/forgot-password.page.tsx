import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { ApiError } from '../../../lib/api/errors'
import { AuthLayout } from '../components/auth-layout'
import { useForgotPassword } from '../hooks/use-auth'
import { forgotPasswordSchema } from '../schemas/auth.schemas'

export function ForgotPasswordPage() {
  const mutation = useForgotPassword()

  const [email, setEmail] = useState('')
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError('')

    const result = forgotPasswordSchema.safeParse({ email })

    if (!result.success) {
      setValidationError(result.error.issues[0]?.message ?? 'Invalid email')
      return
    }

    mutation.mutate(result.data)
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter your registered email address. If an account exists, we'll send you a password reset code."
    >
      {mutation.isSuccess ? (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4"
        >
          <p className="text-sm leading-6 text-green-800">
            {mutation.data.message}
          </p>

          <Link
            to="/reset-password"
            className="mt-4 inline-block text-sm font-semibold text-amber-800 hover:text-amber-950"
          >
            Continue to reset password
          </Link>
        </div>
      ) : (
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

            {validationError && (
              <p className="mt-1.5 text-xs text-red-600">
                {validationError}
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
            {mutation.isPending ? 'Sending...' : 'Send reset code'}
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-stone-600">
        Remember your password?{' '}
        <Link
          to="/login"
          className="font-semibold text-amber-800 hover:text-amber-950"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}