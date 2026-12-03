import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { requireTrustedOrigin } from "../../middleware/require-trusted-origin.js";

import * as notificationController from "./notification.controller.js";

const router = Router();

router.use(authenticate);

router.get("/push/public-key", notificationController.getPushPublicKey);

router.post(
  "/push/subscriptions",
  requireTrustedOrigin,
  notificationController.subscribeToPush,
);

router.delete(
  "/push/subscriptions",
  requireTrustedOrigin,
  notificationController.unsubscribeFromPush,
);

router.get("/", notificationController.list);

router.patch(
  "/read-all",
  requireTrustedOrigin,
  notificationController.markAllAsRead,
);

router.patch(
  "/:notificationId/read",
  requireTrustedOrigin,
  notificationController.markAsRead,
);

router.delete(
  "/:notificationId",
  requireTrustedOrigin,
  notificationController.remove,
);

export default router;
