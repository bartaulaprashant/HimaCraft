import { prisma } from "../../config/database.js";

type PushSubscriptionInput = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export async function savePushSubscription(
  userId: string,
  subscription: PushSubscriptionInput,
) {
  return prisma.pushSubscription.upsert({
    where: {
      endpoint: subscription.endpoint,
    },
    create: {
      userId,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
    update: {
      userId,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
  });
}

export async function removePushSubscription(
  userId: string,
  endpoint: string,
) {
  const result = await prisma.pushSubscription.deleteMany({
    where: {
      userId,
      endpoint,
    },
  });

  return {
    deleted: result.count > 0,
  };
}