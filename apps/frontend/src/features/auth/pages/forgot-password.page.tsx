
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  Mail,
} from 'lucide-react'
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
      setValidationError(
        result.error.issues[0]?.message ?? 'Invalid email',
      )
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
      description="It happens. Enter your registered email and we'll help you get back into your account."
    >
      {mutation.isSuccess ? (
        <div className="space-y-6">
          <div
            role="status"
            className="rounded-2xl border border-green-200 bg-green-50 p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <CheckCircle2 size={25} />
            </div>

            <h3 className="mt-5 font-display text-xl font-medium text-stone-900">
              Check your inbox
            </h3>

            <p className="mt-2 text-sm leading-6 text-green-800">
              {mutation.data.message}
            </p>

            <Link
              to="/reset-password"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-3 text-sm font-semibold !text-white transition hover:bg-stone-800"
            >
              Continue to reset password
            </Link>
          </div>

          <button
            type="button"
            onClick={() => mutation.reset()}
            className="w-full text-sm font-medium text-amber-800 transition hover:text-amber-950"
          >
            Try another email address
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-earth-200 bg-earth-50 text-earth-700">
            <KeyRound size={22} />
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
                onChange={(event) => {
                  setEmail(event.target.value)
                  setValidationError('')
                }}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-stone-300 bg-white py-3.5 pl-11 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
              />
            </div>

            {validationError && (
              <p className="mt-2 text-xs text-red-600">
                {validationError}
              </p>
            )}

            <p className="mt-3 text-xs leading-5 text-stone-500">
              We'll send a six-digit verification code to your
              registered email address.
            </p>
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

            {mutation.isPending ? 'Sending reset code...' : 'Send reset code'}
          </button>
        </form>
      )}

      <div className="mt-8 border-t border-stone-200 pt-6">
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm font-semibold text-amber-800 transition hover:text-amber-950"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
