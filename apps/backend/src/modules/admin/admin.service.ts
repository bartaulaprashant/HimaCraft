import { prisma } from "../../config/database.js";
import type { DashboardQuery } from "./admin.validation.js";
import type { AuditLogsQuery } from "./admin.validation.js";

export async function getDashboardOverview(input: DashboardQuery) {
  const now = new Date();

  const days = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  }[input.period];

  const periodStart = new Date(now);
  periodStart.setDate(periodStart.getDate() - days);

  const [
    totalCustomers,
    productStatuses,
    orderStatuses,
    periodOrders,
    revenueGroups,
    inventories,
    totalVariants,
    recentOrders,
    topSellingProducts
  ] = await Promise.all([
    prisma.user.count({
      where: { role: "CUSTOMER" },
    }),

    prisma.product.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.order.count({
      where: { createdAt: { gte: periodStart } },
    }),

    prisma.payment.groupBy({
      by: ["currency"],
      where: {
        provider: "STRIPE",
        status: {
          in: ["SUCCEEDED", "PARTIALLY_REFUNDED", "REFUNDED"],
        },
        paidAt: {
          gte: periodStart,
          lte: now,
        },
      },
      _sum: {
        amount: true,
        refundedAmount: true,
      },
    }),

    prisma.inventory.findMany({
      select: {
        quantity: true,
        reserved: true,
      },
    }),

    prisma.productVariant.count({
      where: { isActive: true },
    }),

    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        currency: true,
        createdAt: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: { items: true },
        },
      },
    }),
    prisma.$queryRaw<
      Array<{
        productName: string;
        currency: string;
        unitsSold: number;
      }>
    >`
  SELECT
    oi."productName",
    oi.currency,
    SUM(oi.quantity)::int AS "unitsSold"
  FROM "OrderItem" oi
  INNER JOIN "Order" o ON o.id = oi."orderId"
  WHERE o.status = 'DELIVERED'
    AND o."deliveredAt" >= ${periodStart}
    AND o."deliveredAt" <= ${now}
  GROUP BY oi."productName", oi.currency
  ORDER BY SUM(oi.quantity) DESC, oi."productName" ASC
  LIMIT 5
`,
  ]);

  const countByStatus = <T extends string>(
    rows: { status: T; _count: { _all: number } }[],
  ) => Object.fromEntries(rows.map((row) => [row.status, row._count._all]));

  const availableStock = inventories.reduce(
    (sum, item) => sum + Math.max(0, item.quantity - item.reserved),
    0,
  );

  const outOfStockVariants = inventories.filter(
    (item) => item.quantity - item.reserved <= 0,
  ).length;

  return {
    period: {
      name: input.period,
      start: periodStart,
      end: now,
    },

    customers: {
      total: totalCustomers,
    },

    products: {
      ...countByStatus(productStatuses),
      total: productStatuses.reduce((sum, item) => sum + item._count._all, 0),
    },

    orders: {
      ...countByStatus(orderStatuses),
      total: orderStatuses.reduce((sum, item) => sum + item._count._all, 0),
      createdDuringPeriod: periodOrders,
    },

    revenue: revenueGroups.map((group) => ({
      currency: group.currency,
      gross: group._sum.amount ?? 0,
      refunded: group._sum.refundedAmount ?? 0,
      net: (group._sum.amount ?? 0) - (group._sum.refundedAmount ?? 0),
    })),

    inventory: {
      activeVariants: totalVariants,
      trackedVariants: inventories.length,
      availableStock,
      outOfStockVariants,
    },

    recentOrders,
    topSellingProducts
  };
}

export async function getSalesAnalytics(input: DashboardQuery) {
  const now = new Date();

  const days = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  }[input.period];

  const periodStart = new Date(now);
  periodStart.setDate(periodStart.getDate() - days);

  const [dailyOrders, dailyRevenue] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        date: string;
        orders: number;
      }>
    >`
      SELECT
        TO_CHAR(
          DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC'),
          'YYYY-MM-DD'
        ) AS date,
        COUNT(*)::int AS orders
      FROM "Order"
      WHERE "createdAt" >= ${periodStart}
        AND "createdAt" <= ${now}
      GROUP BY DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC')
      ORDER BY DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC')
    `,

    prisma.$queryRaw<
      Array<{
        date: string;
        currency: string;
        gross: string;
        refunded: string;
      }>
    >`
      SELECT
        TO_CHAR(
          DATE_TRUNC('day', p."paidAt" AT TIME ZONE 'UTC'),
          'YYYY-MM-DD'
        ) AS date,
        p.currency,
        SUM(p.amount)::text AS gross,
        SUM(p."refundedAmount")::text AS refunded
      FROM "Payment" p
      WHERE p.status IN (
        'SUCCEEDED',
        'PARTIALLY_REFUNDED',
        'REFUNDED'
      )
        AND p."paidAt" >= ${periodStart}
        AND p.provider = 'STRIPE'
        AND p."paidAt" <= ${now}
      GROUP BY
        DATE_TRUNC('day', p."paidAt" AT TIME ZONE 'UTC'),
        p.currency
      ORDER BY
        DATE_TRUNC('day', p."paidAt" AT TIME ZONE 'UTC'),
        p.currency
    `,
  ]);

  // Generate every UTC date in the selected period, including zero-activity days.
  const dates: string[] = [];

  const cursor = new Date(
    Date.UTC(
      periodStart.getUTCFullYear(),
      periodStart.getUTCMonth(),
      periodStart.getUTCDate(),
    ),
  );

  const lastDate = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  while (cursor.getTime() <= lastDate) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const ordersByDate = new Map(
    dailyOrders.map((row) => [row.date, row.orders]),
  );

  const currencies = [...new Set(dailyRevenue.map((row) => row.currency))];

  const revenue = currencies.map((currency) => ({
    currency,
    data: dates.map((date) => {
      const row = dailyRevenue.find(
        (item) => item.date === date && item.currency === currency,
      );

      const gross = Number(row?.gross ?? 0);
      const refunded = Number(row?.refunded ?? 0);

      return {
        date,
        gross,
        refunded,
        net: gross - refunded,
      };
    }),
  }));

  return {
    period: {
      name: input.period,
      start: periodStart,
      end: now,
      timezone: "UTC",
    },

    orders: dates.map((date) => ({
      date,
      count: ordersByDate.get(date) ?? 0,
    })),

    revenue,
  };
}

export async function getInventoryInsights() {
  const [summaryRows, outOfStockVariants, missingInventoryVariants] =
    await Promise.all([
      prisma.$queryRaw<
        Array<{
          trackedVariants: number;
          physicalStock: number;
          reservedStock: number;
          availableStock: number;
          outOfStockVariants: number;
        }>
      >`
        SELECT
          COUNT(*)::int AS "trackedVariants",
          COALESCE(SUM("quantity"), 0)::int AS "physicalStock",
          COALESCE(SUM("reserved"), 0)::int AS "reservedStock",
          COALESCE(SUM("quantity" - "reserved"), 0)::int AS "availableStock",
          COUNT(*) FILTER (
            WHERE "quantity" - "reserved" <= 0
          )::int AS "outOfStockVariants"
        FROM "Inventory"
      `,

      prisma.$queryRaw<
        Array<{
          variantId: string;
          sku: string;
          variantName: string;
          productName: string;
          quantity: number;
          reserved: number;
          availableStock: number;
        }>
      >`
        SELECT
          pv.id AS "variantId",
          pv.sku,
          pv.name AS "variantName",
          p.name AS "productName",
          i.quantity,
          i.reserved,
          (i.quantity - i.reserved)::int AS "availableStock"
        FROM "Inventory" i
        INNER JOIN "ProductVariant" pv ON pv.id = i."variantId"
        INNER JOIN "Product" p ON p.id = pv."productId"
        WHERE pv."isActive" = true
          AND p.status = 'ACTIVE'
          AND i.quantity - i.reserved <= 0
        ORDER BY i."quantity" - i.reserved ASC, p.name ASC
        LIMIT 20
      `,

      prisma.productVariant.findMany({
        where: {
          isActive: true,
          product: {
            status: "ACTIVE",
          },
          inventory: null,
        },
        take: 20,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          sku: true,
          name: true,
          product: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

  const summary = summaryRows[0];

  return {
    summary: {
      trackedVariants: summary?.trackedVariants ?? 0,
      physicalStock: summary?.physicalStock ?? 0,
      reservedStock: summary?.reservedStock ?? 0,
      availableStock: summary?.availableStock ?? 0,
      outOfStockVariants: summary?.outOfStockVariants ?? 0,
      missingInventoryVariants: await prisma.productVariant.count({
        where: {
          isActive: true,
          product: { status: "ACTIVE" },
          inventory: null,
        },
      }),
    },

    outOfStockVariants,

    missingInventoryVariants: missingInventoryVariants.map((variant) => ({
      variantId: variant.id,
      sku: variant.sku,
      variantName: variant.name,
      productName: variant.product.name,
    })),
  };
}

export async function getAuditLogs(input: AuditLogsQuery) {
  const { page, limit, action, entity, userId, from, to } = input;

  const where = {
    ...(action ? { action } : {}),
    ...(entity ? { entity } : {}),
    ...(userId ? { userId } : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(to) } : {}),
          },
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    }),

    prisma.auditLog.count({ where }),
  ]);

  return {
    logs,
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
