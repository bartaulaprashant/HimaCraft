import type { RequestHandler } from "express";

import * as adminOrderService from "./admin-order.service.js";
import {
  adminOrderIdSchema,
  adminOrderListQuerySchema,
  updateAdminOrderStatusSchema,
  createAdminRefundSchema
} from "./admin-order.validation.js";

import * as paymentRefundService from "../payments/payment-refund.service.js";

export const list: RequestHandler = async (req, res) => {
  const query = adminOrderListQuerySchema.parse(req.query);
  const result = await adminOrderService.listOrders(query);

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const getById: RequestHandler = async (req, res) => {
  const { orderId } = adminOrderIdSchema.parse(req.params);
  const order = await adminOrderService.getOrderById(orderId);

  res.status(200).json({
    success: true,
    data: { order },
  });
};

export const updateStatus: RequestHandler = async (req, res) => {
  const { orderId } = adminOrderIdSchema.parse(req.params);
  const input = updateAdminOrderStatusSchema.parse(req.body);

  const order = await adminOrderService.updateOrderStatus(orderId, input, {
  userId: req.user!.id,
  ipAddress: req.ip ?? null,
});

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    data: { order },
  });
};

export const refundPayment: RequestHandler = async (req, res) => {
  const { orderId } = adminOrderIdSchema.parse(req.params);
  const input = createAdminRefundSchema.parse(req.body);

  const paymentId = req.body.paymentId;

  if (typeof paymentId !== "string") {
    throw new Error("Payment ID is required");
  }

  const order = await adminOrderService.getOrderById(orderId);

  if (!order.payments.some((payment) => payment.id === paymentId)) {
    throw new Error("Payment does not belong to this order");
  }

  const refund = await paymentRefundService.createPaymentRefund(
    paymentId,
    input,
  );

  res.status(200).json({
    success: true,
    message: "Refund request processed",
    data: { refund },
  });
};