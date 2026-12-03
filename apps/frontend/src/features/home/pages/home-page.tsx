import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <section className="text-center">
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
          to="/login"
          className="mt-8 inline-flex rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
        >
          Sign in
        </Link>
      </section>
    </main>
  )
}
