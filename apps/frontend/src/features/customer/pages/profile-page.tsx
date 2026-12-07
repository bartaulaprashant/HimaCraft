import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { updateProfileSchema } from "../schemas/customer.schemas";
import { LockKeyhole, ArrowRight } from "lucide-react";
import {
  useCustomerProfile,
  useUpdateCustomerProfile,
} from "../hooks/use-customer-profile";
import type { CustomerProfile } from "../types/customer.types";

interface ProfileFormProps {
  profile: CustomerProfile;
}

interface ProfileFormValues {
  firstName: string;
  lastName: string;
  phone: string;
}

function ProfileForm({ profile }: ProfileFormProps) {
  const [values, setValues] = useState<ProfileFormValues>({
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone ?? "",
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  const updateMutation = useUpdateCustomerProfile();

  function handleChange(field: keyof ProfileFormValues, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setValidationError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const result = updateProfileSchema.safeParse(values);

    if (!result.success) {
      setValidationError(result.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    updateMutation.mutate(result.data);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="firstName"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            First name
          </label>

          <input
            id="firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            required
            maxLength={80}
            value={values.firstName}
            onChange={(event) => handleChange("firstName", event.target.value)}
            className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />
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
            name="lastName"
            type="text"
            autoComplete="family-name"
            required
            maxLength={80}
            value={values.lastName}
            onChange={(event) => handleChange("lastName", event.target.value)}
            className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Phone number
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={25}
          value={values.phone}
          onChange={(event) => handleChange("phone", event.target.value)}
          placeholder="Enter your phone number"
          className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10"
        />

        <p className="mt-2 text-xs text-stone-500">
          Leave empty to remove your phone number.
        </p>
      </div>

      {validationError && (
        <p role="alert" className="text-sm text-red-700">
          {validationError}
        </p>
      )}

      {updateMutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          {updateMutation.error instanceof Error
            ? updateMutation.error.message
            : "Unable to update your profile."}
        </p>
      )}

      {updateMutation.isSuccess && (
        <p role="status" className="text-sm text-green-700">
          Profile updated successfully.
        </p>
      )}

      <button
        type="submit"
        disabled={updateMutation.isPending}
        className="rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {updateMutation.isPending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

export function ProfilePage() {
  const profileQuery = useCustomerProfile();

  if (profileQuery.isPending) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-12">
        <div className="mx-auto max-w-3xl text-sm text-stone-500">
          Loading your profile...
        </div>
      </main>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-xl font-semibold text-stone-900">
            Unable to load your profile
          </h1>

          <p className="mt-3 text-sm text-red-700">
            {profileQuery.error instanceof Error
              ? profileQuery.error.message
              : "Something went wrong."}
          </p>

          <button
            type="button"
            onClick={() => void profileQuery.refetch()}
            className="mt-5 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const profile = profileQuery.data;

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <Link
            to="/"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to home
          </Link>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-stone-900">
            My profile
          </h1>

          <p className="mt-2 text-sm text-stone-600">
            Manage your personal account information.
          </p>

          <div className="mt-5">
            <Link
              to="/addresses"
              className="inline-flex rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
            >
              Manage delivery addresses →
            </Link>
          </div>
        </div>

        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-8 border-b border-stone-200 pb-6">
            <h2 className="text-lg font-semibold text-stone-900">
              Account information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Email address
                </p>
                <p className="mt-2 text-sm text-stone-900">{profile.email}</p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Account role
                </p>
                <p className="mt-2 text-sm text-stone-900">{profile.role}</p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Email verification
                </p>
                <p className="mt-2 text-sm text-stone-900">
                  {profile.emailVerifiedAt ? "Verified" : "Not verified"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Member since
                </p>
                <p className="mt-2 text-sm text-stone-900">
                  {new Date(profile.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Personal information
            </h2>
            <ProfileForm key={profile.id} profile={profile} />
          </div>
          
            <div className="mt-10 border-t border-stone-200 pt-8">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-stone-900">
                  Security
                </h2>

                <p className="mt-1 text-sm text-stone-500">
                  Manage your account password and keep your account secure.
                </p>
              </div>

              <Link
                to="/change-password"
                className="group flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 transition hover:border-earth-300 hover:bg-earth-50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-earth-700 shadow-sm">
                    <LockKeyhole size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      Change password
                    </p>

                    <p className="mt-1 text-xs leading-5 text-stone-500">
                      Update your password to keep your account protected.
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-stone-400 transition group-hover:translate-x-1 group-hover:text-earth-700"
                />
              </Link>
            </div>
        </section>
      </div>
    </main>
  );
}
