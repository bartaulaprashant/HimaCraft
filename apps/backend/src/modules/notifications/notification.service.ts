import { prisma } from "../../config/database.js";
import { AppError } from "../../shared/errors/app-error.js";

export async function listNotifications(
  userId: string,
  page: number,
  limit: number,
  unreadOnly?: boolean,
) {
  const where = {
    userId,
    ...(unreadOnly ? { readAt: null } : {}),
  };

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),

    prisma.notification.count({ where }),

    prisma.notification.count({
      where: {
        userId,
        readAt: null,
      },
    }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function markNotificationAsRead(
  userId: string,
  notificationId: string,
) {
  const result = await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  // If it was already read, still return it successfully.
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (!notification) {
    throw new AppError(
      404,
      "Notification not found",
      "NOTIFICATION_NOT_FOUND",
    );
  }

  return {
    notification,
    updated: result.count > 0,
  };
}

export async function markAllNotificationsAsRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  return {
    updatedCount: result.count,
  };
}

export async function deleteNotification(
  userId: string,
  notificationId: string,
) {
  const result = await prisma.notification.deleteMany({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (result.count === 0) {
    throw new AppError(
      404,
      "Notification not found",
      "NOTIFICATION_NOT_FOUND",
    );
  }
}
