
import type { RequestHandler } from "express";

import {
  getStripeClient,
  getStripeWebhookSecret,
} from "../../config/stripe.js";
import { handleStripeWebhookEvent } from "./stripe-webhook.service.js";

export const handleStripeWebhook: RequestHandler = async (req, res) => {
  const signature = req.header("stripe-signature");

  if (!signature || !Buffer.isBuffer(req.body)) {
    res.status(400).json({
      success: false,
      message: "Invalid Stripe webhook request",
    });
    return;
  }

  const stripe = getStripeClient();
  const webhookSecret = getStripeWebhookSecret();

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret,
    );
  } catch {
    res.status(400).json({
      success: false,
      message: "Invalid Stripe webhook signature",
    });
    return;
  }

  const result = await handleStripeWebhookEvent(event);

  res.status(200).json({
    success: true,
    data: result,
  });
};
