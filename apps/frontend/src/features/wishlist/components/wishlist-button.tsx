
import { Link } from "react-router-dom";
import { HiHeart, HiOutlineHeart } from "react-icons/hi2";

import { useSession } from "../../auth/hooks/use-session";
import {
  useAddWishlistItem,
  useRemoveWishlistItem,
  useWishlist,
} from "../hooks/use-wishlist";

export function WishlistButton({
  variantId,
  productName,
}: {
  variantId: string;
  productName: string;
}) {
  const { user, status } = useSession();

  const isCustomer = user?.role === "CUSTOMER";
  const wishlistQuery = useWishlist(isCustomer);

  const addMutation = useAddWishlistItem();
  const removeMutation = useRemoveWishlistItem();

  if (status === "checking") {
    return (
      <span className="text-xs text-muted">Checking account...</span>
    );
  }

  if (status === "unauthenticated") {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-3 py-2 text-xs font-medium text-brand-800 transition hover:border-brand-600 hover:bg-brand-50"
      >
        <HiOutlineHeart size={17} />
        Sign in to save
      </Link>
    );
  }

  if (!isCustomer) return null;

  if (wishlistQuery.isPending) {
    return (
      <span className="text-xs text-muted">Loading wishlist...</span>
    );
  }

  if (wishlistQuery.isError) {
    return (
      <div>
        <p className="text-xs text-red-700">
          Unable to check wishlist.
        </p>
        <button
          type="button"
          onClick={() => void wishlistQuery.refetch()}
          className="mt-1 text-xs font-semibold text-brand-700 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const isSaved = wishlistQuery.data.items.some(
    (item) => item.variantId === variantId,
  );

  const isPending = addMutation.isPending || removeMutation.isPending;

  function handleToggle() {
    if (isPending) return;

    if (isSaved) {
      removeMutation.mutate(variantId);
    } else {
      addMutation.mutate({ variantId });
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={
          isSaved
            ? `Remove ${productName} from wishlist`
            : `Add ${productName} to wishlist`
        }
        title={isSaved ? "Remove from wishlist" : "Add to wishlist"}
        disabled={isPending}
        onClick={handleToggle}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isSaved
            ? "border-earth-200 bg-earth-50 text-earth-700 hover:bg-earth-100"
            : "border-stone-200 bg-white text-brand-800 hover:border-brand-500 hover:bg-brand-50"
        }`}
      >
        {isSaved ? (
          <HiHeart size={17} aria-hidden="true" />
        ) : (
          <HiOutlineHeart size={17} aria-hidden="true" />
        )}
        {isPending ? "Updating..." : isSaved ? "Saved" : "Save"}
      </button>

      {addMutation.isError && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {addMutation.error instanceof Error
            ? addMutation.error.message
            : "Unable to save this item."}
        </p>
      )}

      {removeMutation.isError && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {removeMutation.error instanceof Error
            ? removeMutation.error.message
            : "Unable to remove this item."}
        </p>
      )}
    </div>
  );
}
