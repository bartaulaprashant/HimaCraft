import type { Prisma } from "../../../generated/prisma/client.js";

type OrderNotificationInput = {
  userId: string;
  orderId: string;
  orderNumber: string;
  status: string;
};

export async function createOrderNotification(
  tx: Prisma.TransactionClient,
  input: OrderNotificationInput,
) {
  const title =
    input.status === "PENDING"
      ? "Order placed"
      : "Order status updated";

  const message =
    input.status === "PENDING"
      ? `Your order ${input.orderNumber} has been placed successfully.`
      : `Your order ${input.orderNumber} is now ${input.status.toLowerCase()}.`;

  return tx.notification.create({
    data: {
      userId: input.userId,
      type: "ORDER",
      title,
      message,
      data: {
        orderId: input.orderId,
        orderNumber: input.orderNumber,
        status: input.status,
      },
    },
  });
}