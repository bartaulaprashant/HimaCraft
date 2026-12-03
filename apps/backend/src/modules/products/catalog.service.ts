
import { prisma } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";
import type { z } from "zod";
import type { productListQuerySchema } from "./catalog.validation.js";

type ProductListQuery = z.infer<typeof productListQuerySchema>;

const productCardInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  artisan: {
    select: { id: true, name: true, slug: true },
  },
  images: {
    where: { isPrimary: true },
    take: 1,
    select: {
      id: true,
      url: true,
      altText: true,
    },
  },
  variants: {
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      sku: true,
      price: true,
      compareAtPrice: true,
      currency: true,
      size: true,
      color: true,
      inventory: {
        select: {
          quantity: true,
          reserved: true,
        },
      },
    },
  },
} as const;


export async function listPublicProducts(query: ProductListQuery) {
  const {
    page,
    limit,
    search,
    categoryId,
    artisanId,
    material,
    minPrice,
    maxPrice,
    sortBy,
  } = query;

  const priceFilter =
    minPrice !== undefined || maxPrice !== undefined
      ? {
          some: {
            isActive: true,
            ...(minPrice !== undefined ? { price: { gte: minPrice } } : {}),
            ...(maxPrice !== undefined ? { price: { lte: maxPrice } } : {}),
          },
        }
      : undefined;

  const where = {
    status: "ACTIVE" as const,
    ...(search
      ? { name: { contains: search, mode: "insensitive" as const } }
      : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(artisanId ? { artisanId } : {}),
    ...(material
      ? { material: { contains: material, mode: "insensitive" as const } }
      : {}),
    ...(priceFilter ? { variants: priceFilter } : {}),
  };

  const skip = (page - 1) * limit;

  // Price sorting is performed in PostgreSQL before pagination.
  if (sortBy === "price_asc" || sortBy === "price_desc") {
    const [total, rows] = await Promise.all([
      prisma.product.count({ where }),

      prisma.$queryRaw<Array<{ id: string }>>`
        SELECT p."id"
        FROM "Product" AS p
        LEFT JOIN LATERAL (
          SELECT MIN(v."price") AS "minPrice"
          FROM "ProductVariant" AS v
          WHERE v."productId" = p."id"
            AND v."isActive" = TRUE
        ) AS price ON TRUE
        WHERE
          p."status" = 'ACTIVE'

          AND (
            ${search ?? null}::text IS NULL
            OR strpos(lower(p."name"), lower(${search ?? null}::text)) > 0
          )

          AND (
            ${categoryId ?? null}::text IS NULL
            OR p."categoryId" = ${categoryId ?? null}::text
          )

          AND (
            ${artisanId ?? null}::text IS NULL
            OR p."artisanId" = ${artisanId ?? null}::text
          )

          AND (
            ${material ?? null}::text IS NULL
            OR strpos(lower(p."material"), lower(${material ?? null}::text)) > 0
          )

          AND (
            (
              ${minPrice ?? null}::integer IS NULL
              AND ${maxPrice ?? null}::integer IS NULL
            )
            OR EXISTS (
              SELECT 1
              FROM "ProductVariant" AS filtered_variant
              WHERE filtered_variant."productId" = p."id"
                AND filtered_variant."isActive" = TRUE
                AND (
                  ${minPrice ?? null}::integer IS NULL
                  OR filtered_variant."price" >= ${minPrice ?? null}
                )
                AND (
                  ${maxPrice ?? null}::integer IS NULL
                  OR filtered_variant."price" <= ${maxPrice ?? null}
                )
            )
          )

        ORDER BY
          CASE
            WHEN ${sortBy} = 'price_asc' THEN price."minPrice"
          END ASC NULLS LAST,

          CASE
            WHEN ${sortBy} = 'price_desc' THEN price."minPrice"
          END DESC NULLS LAST,

          p."createdAt" DESC,
          p."id" ASC

        LIMIT ${limit}
        OFFSET ${skip}
      `,
    ]);

    const ids = rows.map((row) => row.id);

    const fetchedProducts = ids.length
      ? await prisma.product.findMany({
          where: { id: { in: ids } },
          include: productCardInclude,
        })
      : [];

    // findMany does not guarantee the order of IDs supplied in `in`.
    const productsById = new Map(
      fetchedProducts.map((product) => [product.id, product]),
    );

    const products = rows.flatMap((row) => {
      const product = productsById.get(row.id);
      return product ? [product] : [];
    });

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // Existing Prisma-based sorting for newest and name sorting.
  const orderBy =
    sortBy === "name_asc"
      ? { name: "asc" as const }
      : sortBy === "name_desc"
        ? { name: "desc" as const }
        : { createdAt: "desc" as const };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productCardInclude,
      orderBy,
      skip,
      take: limit,
    }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}


export async function getPublicProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      status: "ACTIVE",
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      artisan: {
        select: {
          id: true,
          name: true,
          slug: true,
          bio: true,
          location: true,
          imageUrl: true,
          isVerified: true,
        },
      },
      images: {
        orderBy: [
          { isPrimary: "desc" },
          { sortOrder: "asc" },
        ],
      },
      variants: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        include: {
          inventory: {
            select: {
              quantity: true,
              reserved: true,
            },
          },
        },
      },
    },
  });

  if (!product) {
    throw new AppError(
      404,
      "Product not found",
      "PRODUCT_NOT_FOUND",
    );
  }

  return product;
}
