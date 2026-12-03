import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { ApiError } from '../../../lib/api/errors'
import { AuthLayout } from '../components/auth-layout'
import { useRegister } from '../hooks/use-auth'
import { registerSchema } from '../schemas/auth.schemas'

export function RegisterPage() {
  const navigate = useNavigate()
  const registerMutation = useRegister()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setValidationErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationErrors({})

    const result = registerSchema.safeParse({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
    })

    const errors: Record<string, string> = {}

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0])
        errors[field] ??= issue.message
      }
    }

    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    registerMutation.mutate(result.data!, {
      onSuccess: () => navigate('/', { replace: true }),
    })
  }

  const apiError = registerMutation.error
  const errorMessage =
    apiError instanceof ApiError
      ? apiError.message
      : apiError instanceof Error
        ? apiError.message
        : null

  const inputClass =
    'w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10'

  function renderError(field: string) {
    return validationErrors[field] ? (
      <p className="mt-1.5 text-xs text-red-600">
        {validationErrors[field]}
      </p>
    ) : null
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Join HimaCraft and discover authentic Nepali craftsmanship."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="firstName"
              className="mb-2 block text-sm font-medium text-stone-700"
            >
              First name
            </label>
            <input
              id="firstName"
              autoComplete="given-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              placeholder="First name"
              className={inputClass}
            />
            {renderError('firstName')}
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="mb-2 block text-sm font-medium text-stone-700"
            >
              Last name
            </label>
            <input
              id="lastName"
              autoComplete="family-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              placeholder="Last name"
              className={inputClass}
            />
            {renderError('lastName')}
          </div>
        </div>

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
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
          {renderError('email')}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Phone number <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            placeholder="Your phone number"
            className={inputClass}
          />
          {renderError('phone')}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="At least 10 characters"
              className={`${inputClass} pr-12`}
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
          {renderError('password')}
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(event) =>
              updateField('confirmPassword', event.target.value)
            }
            placeholder="Enter your password again"
            className={inputClass}
          />
          {renderError('confirmPassword')}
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
          disabled={registerMutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {registerMutation.isPending && (
            <LoaderCircle size={17} className="animate-spin" />
          )}
          {registerMutation.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-stone-600">
        Already have an account?{' '}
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
