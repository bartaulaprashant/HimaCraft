import { prisma } from "../../config/database.js";
import { webPush } from "./push.service.js";
import type { PushPayload } from "./push-delivery.types.js"

export async function sendPushToSubscription(
  subscriptionId: string,
  payload: PushPayload,
) {
  const subscription = await prisma.pushSubscription.findUnique({
    where: { id: subscriptionId },
    select: {
      id: true,
      endpoint: true,
      p256dh: true,
      auth: true,
    },
  });

  // Subscription may have been removed after the job was queued.
  if (!subscription) {
    return { sent: false, removed: false };
  }

  try {
    await webPush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify(payload),
    );

    return { sent: true, removed: false };
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode;

    if (statusCode === 404 || statusCode === 410) {
      await prisma.pushSubscription.deleteMany({
        where: { id: subscription.id },
      });

      return { sent: false, removed: true };
    }

    // Throw so BullMQ can retry this individual subscription.
    throw error;
  }
}