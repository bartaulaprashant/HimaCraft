import { prisma } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";

import type { z } from "zod";

import type {
  createProductSchema,
  updateProductSchema,
  adminProductListQuerySchema
} from "./product.validation.js";
import { invalidateVersionedCache } from "../../shared/cache/redis-cache.js";

import type { AuditActor } from "../../shared/audit/audit-log.js";
import { writeAuditLog } from "../../shared/audit/audit-log.js";

type CreateProductInput = z.infer<typeof createProductSchema>;
type UpdateProductInput = z.infer<typeof updateProductSchema>;
type AdminProductListQuery = z.infer<
  typeof adminProductListQuerySchema
>;

const productInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  artisan: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} as const;

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

async function validateReferences(
  categoryId?: string,
  artisanId?: string | null,
) {
  if (categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new AppError(404, "Category not found", "CATEGORY_NOT_FOUND");
    }
  }

  if (artisanId) {
    const artisan = await prisma.artisan.findUnique({
      where: { id: artisanId },
      select: { id: true },
    });

    if (!artisan) {
      throw new AppError(404, "Artisan not found", "ARTISAN_NOT_FOUND");
    }
  }
}

export async function createProduct(
  input: CreateProductInput,
  actor: AuditActor,
) {
  const slug = input.slug ?? slugify(input.name);

  if (!slug) {
    throw new AppError(
      400,
      "Provide a valid product slug",
      "INVALID_PRODUCT_SLUG",
    );
  }

  await validateReferences(input.categoryId, input.artisanId);

  try {
    return await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: { ...input, slug },
        include: productInclude,
      });

      await writeAuditLog(tx, actor, {
        action: "PRODUCT_CREATED",
        entity: "Product",
        entityId: product.id,
        metadata: { slug: product.slug },
      });

      await invalidateVersionedCache("categories");
      return product;
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      throw new AppError(
        409,
        "Product slug already exists",
        "PRODUCT_SLUG_EXISTS",
      );
    }

    throw error;
  }
}

export async function getProductById(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: productInclude,
  });

  if (!product) {
    throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }

  return product;
}

export async function updateProduct(
  productId: string,
  input: UpdateProductInput,
  actor: AuditActor,
) {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }

  await validateReferences(input.categoryId, input.artisanId);

  try {
    return await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id: productId },
        data: input,
        include: productInclude,
      });

      await writeAuditLog(tx, actor, {
        action: "PRODUCT_UPDATED",
        entity: "Product",
        entityId: product.id,
        metadata: { changedFields: Object.keys(input) },
      });

      await invalidateVersionedCache("categories");
      return product;
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      throw new AppError(
        409,
        "Product slug already exists",
        "PRODUCT_SLUG_EXISTS",
      );
    }

    if (isPrismaError(error, "P2025")) {
      throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
    }

    throw error;
  }
}

export async function archiveProduct(productId: string, actor: AuditActor) {
  try {
    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: productId },
        data: {
          status: "ARCHIVED",
          isFeatured: false,
        },
        select: {
          id: true,
          status: true,
        },
      });

      await writeAuditLog(tx, actor, {
        action: "PRODUCT_ARCHIVED",
        entity: "Product",
        entityId: updated.id,
        metadata: { status: updated.status },
      });

      return updated;
    });
    await invalidateVersionedCache("categories");

    return product;
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      throw new AppError(404, "Product not found", "PRODUCT_NOT_FOUND");
    }

    throw error;
  }
}


export async function listAdminProducts(
  query: AdminProductListQuery,
) {
  const {
    page,
    limit,
    search,
    status,
    sortBy,
  } = query;

  const where = {
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive" as const,
          },
        }
      : {}),
    ...(status ? { status } : {}),
  };

  const orderBy =
    sortBy === "name_asc"
      ? { name: "asc" as const }
      : sortBy === "name_desc"
        ? { name: "desc" as const }
        : { createdAt: "desc" as const };

  const skip = (page - 1) * limit;

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),

    prisma.product.findMany({
      where,
      include: {
        ...productInclude,

        images: {
          where: { isPrimary: true },
          take: 1,
          select: {
            id: true,
            url: true,
            altText: true,
          },
        },

        _count: {
          select: {
            variants: true,
            images: true,
          },
        },
      },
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