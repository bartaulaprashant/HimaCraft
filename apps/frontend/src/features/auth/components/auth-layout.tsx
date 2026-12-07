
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
    <main className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-brand-900 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute -right-36 -top-32 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 -top-12 h-[25rem] w-[25rem] rounded-full border border-earth-400/20" />
        <div className="pointer-events-none absolute -bottom-64 -left-40 h-[38rem] w-[38rem] rounded-full border border-white/10" />

        <div className="pointer-events-none absolute bottom-20 right-12 h-72 w-72 rounded-full bg-brand-700/40 blur-3xl" />

        <Link
          to="/"
          className="relative z-10 inline-block w-fit font-display text-3xl font-semibold tracking-tight text-white"
        >
          Hima<span className="text-earth-300">Craft</span>
        </Link>

        <div className="relative z-10 max-w-xl py-16">
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-10 bg-earth-400" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-earth-300">
              Made with heritage
            </p>
          </div>

          <h1 className="font-display text-6xl font-medium leading-[1.05] tracking-tight xl:text-7xl">
            Tradition in
            <br />
            every thread.
            <span className="mt-2 block text-earth-300">
              Craft in every detail.
            </span>
          </h1>

          <p className="mt-8 max-w-md text-sm leading-7 text-white/60">
            Discover thoughtfully crafted Pashmina and handmade
            treasures from the heart of Nepal. Every piece carries
            a story of skill, culture, and tradition.
          </p>

          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-earth-300/40 font-display text-lg text-earth-300">
              H
            </div>
            <div>
              <p className="text-xs font-medium text-white/90">
                Authentic Nepali craftsmanship
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-white/40">
                Rooted in tradition
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-[10px] uppercase tracking-[0.18em] text-white/40">
          HimaCraft · Made with heritage
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 inline-block font-display text-3xl font-semibold tracking-tight text-brand-900 lg:hidden"
          >
            Hima<span className="text-earth-600">Craft</span>
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-earth-600">
              Welcome to HimaCraft
            </p>

            <h2 className="font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
              {title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted">
              {description}
            </p>
          </div>

          {children}

          <div className="mt-10 border-t border-stone-200 pt-5 text-center">
            <p className="text-[10px] uppercase tracking-[0.14em] text-stone-400">
              Authentic Nepali craftsmanship
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
