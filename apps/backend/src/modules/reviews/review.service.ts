
import { prisma } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";

type CreateReviewInput = {
  rating: number;
  comment?: string | null;
};

type UpdateReviewInput = {
  rating?: number;
  comment?: string | null;
};

const reviewInclude = {
  user: {
    select: {
      firstName: true,
      lastName: true,
    },
  },
} as const;

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function ensureActiveProduct(productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (!product) {
    throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }
}

async function ensureDeliveredPurchase(
  userId: string,
  productId: string,
) {
  const purchase = await prisma.orderItem.findFirst({
    where: {
      order: {
        is: {
          userId,
          status: "DELIVERED",
        },
      },
      variant: {
        is: {
          productId,
        },
      },
    },
    select: { id: true },
  });

  if (!purchase) {
    throw new AppError(
      403,
      "You can only review products from delivered orders",
      "PURCHASE_NOT_VERIFIED",
    );
  }
}

export async function createReview(
  userId: string,
  productId: string,
  input: CreateReviewInput,
) {
  await ensureActiveProduct(productId);
  await ensureDeliveredPurchase(userId, productId);

  try {
    return await prisma.review.create({
      data: {
        userId,
        productId,
        rating: input.rating,
        comment: input.comment ?? null,
        isVerified: true,
      },
      include: reviewInclude,
    });
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new AppError(
        409,
        "You have already reviewed this product",
        "REVIEW_ALREADY_EXISTS",
      );
    }

    throw error;
  }
}

export async function updateReview(
  userId: string,
  reviewId: string,
  input: UpdateReviewInput,
) {
  const existingReview = await prisma.review.findFirst({
    where: {
      id: reviewId,
      userId,
    },
    select: { id: true },
  });

  if (!existingReview) {
    throw new AppError(404, "Review not found", "REVIEW_NOT_FOUND");
  }

  return prisma.review.update({
    where: { id: reviewId },
    data: {
      ...(input.rating !== undefined
        ? { rating: input.rating }
        : {}),
      ...(input.comment !== undefined
        ? { comment: input.comment }
        : {}),
    },
    include: reviewInclude,
  });
}

export async function deleteReview(
  userId: string,
  reviewId: string,
) {
  const existingReview = await prisma.review.findFirst({
    where: {
      id: reviewId,
      userId,
    },
    select: { id: true },
  });

  if (!existingReview) {
    throw new AppError(404, "Review not found", "REVIEW_NOT_FOUND");
  }

  await prisma.review.delete({
    where: { id: reviewId },
  });
}

export async function listProductReviews(
  productId: string,
  page: number,
  limit: number,
) {
  await ensureActiveProduct(productId);

  const where = { productId };
  const skip = (page - 1) * limit;

  const [reviews, total, aggregate] = await Promise.all([
    prisma.review.findMany({
      where,
      include: reviewInclude,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),

    prisma.review.count({ where }),

    prisma.review.aggregate({
      where,
      _avg: { rating: true },
    }),
  ]);

  return {
    reviews,
    summary: {
      averageRating: aggregate._avg.rating ?? 0,
      totalReviews: total,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
