import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  description: string
}

export function AuthLayout({
  children,
  title,
  description,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-stone-50 lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-stone-900 p-12 text-stone-50 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-amber-700/30" />
        <div className="absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full border border-amber-700/20" />

        <Link to="/" className="relative z-10 text-2xl font-semibold tracking-tight">
          Hima<span className="text-amber-500">Craft</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-amber-500">
            Made with heritage
          </p>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            Tradition in every thread.
            <span className="mt-2 block text-stone-400">
              Craft in every detail.
            </span>
          </h1>
          <p className="mt-6 max-w-md leading-7 text-stone-400">
            Discover thoughtfully crafted Pashmina and handmade treasures
            from the heart of Nepal.
          </p>
        </div>

        <p className="relative z-10 text-sm text-stone-500">
          Authentic Nepali craftsmanship.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-12 inline-block text-2xl font-semibold tracking-tight text-stone-900 lg:hidden"
          >
            Hima<span className="text-amber-700">Craft</span>
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-amber-800">
              Welcome to HimaCraft
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-stone-900">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              {description}
            </p>
          </div>

          {children}
        </div>
      </section>
    </main>
  )
}
