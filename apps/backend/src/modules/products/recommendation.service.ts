import { prisma } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";

const recommendationProductInclude = {
  category: true,
  artisan: true,
  images: {
    orderBy: { sortOrder: "asc" as const },
  },
  variants: {
    where: { isActive: true },
    include: { inventory: true },
  },
  _count: {
    select: { reviews: true },
  },
};

async function getProductsInOrder(
  productIds: string[],
  limit: number,
) {
  if (productIds.length === 0) return [];

  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      status: "ACTIVE",
      variants: { some: { isActive: true } },
    },
    include: recommendationProductInclude,
  });

  const productMap = new Map(
    products.map((product) => [product.id, product]),
  );

  return productIds
    .map((id) => productMap.get(id))
    .filter((product) => product !== undefined)
    .slice(0, limit);
}

export async function getPopularProducts(limit: number) {
  // Count quantities sold through delivered orders.
  const orderItems = await prisma.orderItem.findMany({
    where: {
      variantId: { not: null },
      order: {
        is: { status: "DELIVERED" },
      },
    },
    select: {
      variantId: true,
      quantity: true,
    },
  });

  if (orderItems.length === 0) return [];

  const variantIds = [
    ...new Set(
      orderItems
        .map((item) => item.variantId)
        .filter((id): id is string => id !== null),
    ),
  ];

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    select: {
      id: true,
      productId: true,
    },
  });

  const productByVariant = new Map(
    variants.map((variant) => [variant.id, variant.productId]),
  );

  const salesByProduct = new Map<string, number>();

  for (const item of orderItems) {
    if (!item.variantId) continue;

    const productId = productByVariant.get(item.variantId);
    if (!productId) continue;

    salesByProduct.set(
      productId,
      (salesByProduct.get(productId) ?? 0) + item.quantity,
    );
  }

  const rankedProductIds = [...salesByProduct.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([productId]) => productId);

  return getProductsInOrder(rankedProductIds, limit);
}

export async function getRelatedProducts(
  productId: string,
  limit: number,
) {
  const currentProduct = await prisma.product.findFirst({
    where: {
      id: productId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      categoryId: true,
      material: true,
    },
  });

  if (!currentProduct) {
    throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }

  const baseWhere = {
    status: "ACTIVE" as const,
    id: { not: productId },
    categoryId: currentProduct.categoryId,
    variants: { some: { isActive: true } },
  };

  // Prefer products matching both category and material.
  const matchingMaterial = currentProduct.material
    ? await prisma.product.findMany({
        where: {
          ...baseWhere,
          material: currentProduct.material,
        },
        include: recommendationProductInclude,
        take: limit,
        orderBy: [
          { isFeatured: "desc" },
          { createdAt: "desc" },
        ],
      })
    : [];

  if (matchingMaterial.length >= limit) {
    return matchingMaterial;
  }

  const excludedIds = [
    productId,
    ...matchingMaterial.map((product) => product.id),
  ];

  const remaining = await prisma.product.findMany({
    where: {
      ...baseWhere,
      id: { notIn: excludedIds },
    },
    include: recommendationProductInclude,
    take: limit - matchingMaterial.length,
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ],
  });

  return [...matchingMaterial, ...remaining];
}

export async function getPersonalizedProducts(
  userId: string,
  limit: number,
) {
  const orderItems = await prisma.orderItem.findMany({
    where: {
      variantId: { not: null },
      order: {
        is: {
          userId,
          status: "DELIVERED",
        },
      },
    },
    select: {
      variant: {
        select: {
          product: {
            select: {
              id: true,
              categoryId: true,
            },
          },
        },
      },
    },
  });

  const purchasedProductIds = new Set<string>();
  const categoryCounts = new Map<string, number>();

  for (const item of orderItems) {
    const product = item.variant?.product;
    if (!product) continue;

    purchasedProductIds.add(product.id);

    categoryCounts.set(
      product.categoryId,
      (categoryCounts.get(product.categoryId) ?? 0) + 1,
    );
  }

  // New customers receive popular-product recommendations.
  if (categoryCounts.size === 0) {
    return getPopularProducts(limit);
  }

  const candidates = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      categoryId: {
        in: [...categoryCounts.keys()],
      },
      id: {
        notIn: [...purchasedProductIds],
      },
      variants: { some: { isActive: true } },
    },
    include: recommendationProductInclude,
  });

  // Prefer categories the customer has purchased from most often.
  candidates.sort((a, b) => {
    const scoreA = categoryCounts.get(a.categoryId) ?? 0;
    const scoreB = categoryCounts.get(b.categoryId) ?? 0;

    return (
      scoreB - scoreA ||
      Number(b.isFeatured) - Number(a.isFeatured) ||
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  });

  const recommendations = candidates.slice(0, limit);

  // Fill remaining slots with popular products the customer hasn't bought.
  if (recommendations.length < limit) {
    const popular = await getPopularProducts(limit + purchasedProductIds.size);

    const existingIds = new Set([
      ...purchasedProductIds,
      ...recommendations.map((product) => product.id),
    ]);

    recommendations.push(
      ...popular
        .filter((product) => !existingIds.has(product.id))
        .slice(0, limit - recommendations.length),
    );
  }

  return recommendations;
}