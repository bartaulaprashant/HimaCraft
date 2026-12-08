
import { ArrowUpRight, Boxes, Package, Tags, Users } from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    title: "Products",
    description: "Manage product listings, variants, images, and availability.",
    path: "/admin/products",
    icon: Package,
  },
  {
    title: "Categories",
    description: "Organize the catalog and manage product categories.",
    path: "/admin/categories",
    icon: Tags,
  },
  {
    title: "Artisans",
    description: "Manage artisan profiles and their product associations.",
    path: "/admin/artisans",
    icon: Users,
  },
  {
    title: "Inventory",
    description: "Review stock levels and manage inventory adjustments.",
    path: "/admin/inventory",
    icon: Boxes,
  },
];

export function AdminOverviewPage() {
  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          Workspace overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
          Welcome to your workspace
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-500">
          Manage your HimaCraft store, catalog, artisans, and inventory from
          one place.
        </p>
      </header>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-stone-900">
            Management
          </h2>
          <span className="text-xs font-medium text-stone-400">
            4 sections
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {sections.map(({ title, description, path, icon: Icon }) => (
            <Link
              key={title}
              to={path}
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800 transition-colors group-hover:bg-brand-900 group-hover:text-white">
                  <Icon size={21} strokeWidth={1.7} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-stone-300 transition-colors group-hover:text-brand-800"
                />
              </div>

              <h3 className="mt-5 text-base font-semibold text-stone-900">
                {title}
              </h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-stone-500">
                {description}
              </p>
              <span className="mt-4 inline-block text-xs font-semibold text-brand-800">
                Open management
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Workspace information
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-500">
          Your management sections are available from the workspace
          navigation. Order management, payments, and analytics can be added
          here when their corresponding pages and data sources are available.
        </p>
      </section>
    </div>
  );
}
