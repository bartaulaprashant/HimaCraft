import type { RequestHandler } from "express";

import { AppError } from "../../shared/errors/app-error.js";
import * as notificationService from "./notification.service.js";

import {
  listNotificationsQuerySchema,
  notificationIdParamsSchema,
} from "./notification.validation.js";

import { env } from "../../config/env.js";
import * as pushSubscriptionService from "./push-subscription.service.js";

import {
  pushSubscriptionSchema,
  pushSubscriptionEndpointSchema,
} from "./notification.validation.js";

function getUserId(req: Parameters<RequestHandler>[0]): string {
  if (!req.user) {
    throw new AppError(
      401,
      "Authentication required",
      "UNAUTHENTICATED",
    );
  }

  return req.user.id;
}

export const list: RequestHandler = async (req, res) => {
  const { page, limit, unreadOnly } =
    listNotificationsQuerySchema.parse(req.query);

  const result = await notificationService.listNotifications(
    getUserId(req),
    page,
    limit,
    unreadOnly,
  );

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const markAsRead: RequestHandler = async (req, res) => {
  const { notificationId } =
    notificationIdParamsSchema.parse(req.params);

  const result = await notificationService.markNotificationAsRead(
    getUserId(req),
    notificationId,
  );

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
    data: result,
  });
};

export const markAllAsRead: RequestHandler = async (req, res) => {
  const result = await notificationService.markAllNotificationsAsRead(
    getUserId(req),
  );

  res.status(200).json({
    success: true,
    message: "Notifications marked as read",
    data: result,
  });
};

export const remove: RequestHandler = async (req, res) => {
  const { notificationId } =
    notificationIdParamsSchema.parse(req.params);

  await notificationService.deleteNotification(
    getUserId(req),
    notificationId,
  );

  res.status(200).json({
    success: true,
    message: "Notification deleted successfully",
  });
};


export const getPushPublicKey: RequestHandler = (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      publicKey: env.VAPID_PUBLIC_KEY,
    },
  });
};

export const subscribeToPush: RequestHandler = async (req, res) => {
  const subscription = pushSubscriptionSchema.parse(req.body);

  await pushSubscriptionService.savePushSubscription(
    getUserId(req),
    subscription,
  );

  res.status(201).json({
    success: true,
    message: "Push subscription saved successfully",
  });
};

export const unsubscribeFromPush: RequestHandler = async (req, res) => {
  const { endpoint } = pushSubscriptionEndpointSchema.parse(req.body);

  const result = await pushSubscriptionService.removePushSubscription(
    getUserId(req),
    endpoint,
  );

  res.status(200).json({
    success: true,
    message: result.deleted
      ? "Push subscription removed successfully"
      : "Push subscription was not found",
  });
};