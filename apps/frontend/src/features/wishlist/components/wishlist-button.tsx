import { Link } from "react-router-dom";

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
    return <p className="text-xs text-stone-500">Checking account...</p>;
  }

  if (status === "unauthenticated") {
    return (
      <Link
        to="/login"
        className="text-sm font-semibold text-amber-800 hover:text-amber-900"
      >
        Sign in to save this item
      </Link>
    );
  }

  if (!isCustomer) return null;

  if (wishlistQuery.isPending) {
    return <p className="text-xs text-stone-500">Loading wishlist...</p>;
  }

  if (wishlistQuery.isError) {
    return (
      <div>
        <p className="text-xs text-red-700">Unable to check wishlist.</p>
        <button
          type="button"
          onClick={() => void wishlistQuery.refetch()}
          className="mt-1 text-xs font-semibold text-amber-800 hover:text-amber-900"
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
        disabled={addMutation.isPending || removeMutation.isPending}
        onClick={handleToggle}
      >
        {isSaved ? "♥ Remove from wishlist" : "♡ Add to wishlist"}
      </button>

      {addMutation.isError && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {addMutation.error instanceof Error
            ? addMutation.error.message
            : "Unable to save this item."}
        </p>
      )}

      {removeMutation.isError && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {removeMutation.error instanceof Error
            ? removeMutation.error.message
            : "Unable to remove this item."}
        </p>
      )}
    </div>
  );
}
