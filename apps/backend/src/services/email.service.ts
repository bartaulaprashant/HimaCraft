
import nodemailer from "nodemailer";

import { env } from "../config/env.js";
import logger from "../config/logger.js";

export type OrderEmailJobPayload = {
  event: "ORDER_PLACED" | "ORDER_STATUS_UPDATED" | "ORDER_CANCELLED";
  to: string;
  customerName: string;
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  items: Array<{
    productName: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
    total: number;
    currency: string;
  }>;
  trackingNumber?: string | null;
};

function getTransporter() {
  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASSWORD ||
    !env.MAIL_FROM
  ) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD,
    },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export async function sendPasswordResetOtp(
  email: string,
  otp: string,
): Promise<void> {
  const transporter = getTransporter();

  if (!transporter || !env.MAIL_FROM) {
    logger.error("Password reset email service is not configured");
    throw new Error("Email service is unavailable");
  }

  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: email,
    subject: "Your HimaCraft password reset code",
    text: [
      `Your HimaCraft password reset code is: ${otp}`,
      "",
      "This code expires in 10 minutes.",
      "If you did not request a password reset, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto;">
        <h2>Reset your HimaCraft password</h2>
        <p>Use the following verification code to reset your password:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 8px; padding: 16px 0;">
          ${otp}
        </div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export async function sendOrderEmail(
  payload: OrderEmailJobPayload,
): Promise<void> {
  const transporter = getTransporter();

  if (!transporter || !env.MAIL_FROM) {
    logger.error("Order email service is not configured", {
      orderNumber: payload.orderNumber,
    });

    throw new Error("Email service is unavailable");
  }

  const customerName = escapeHtml(payload.customerName);
  const orderNumber = escapeHtml(payload.orderNumber);
  const status = escapeHtml(payload.status);
  const currency = escapeHtml(payload.currency);

  let subject: string;
  let heading: string;
  let message: string;

  switch (payload.event) {
    case "ORDER_PLACED":
      subject = `Order confirmation - ${payload.orderNumber}`;
      heading = "Thank you for your order!";
      message = "Your order has been placed successfully.";
      break;

    case "ORDER_CANCELLED":
      subject = `Order cancelled - ${payload.orderNumber}`;
      heading = "Your order has been cancelled";
      message = "Your order has been cancelled successfully.";
      break;

    case "ORDER_STATUS_UPDATED":
      subject = `Order update - ${payload.orderNumber}`;
      heading = "Your order status has been updated";
      message = `Your order status is now ${status.toLowerCase()}.`;
      break;
  }

  const itemText = payload.items.map(
    (item) =>
      `${item.productName} (${item.variantName}) x ${item.quantity} - ${item.currency} ${item.total}`,
  );

  const itemHtml = payload.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">
            ${escapeHtml(item.productName)} (${escapeHtml(item.variantName)})
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">
            ${item.quantity}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">
            ${escapeHtml(item.currency)} ${item.total}
          </td>
        </tr>
      `,
    )
    .join("");

  const trackingHtml = payload.trackingNumber
    ? `<p>Tracking number: <strong>${escapeHtml(payload.trackingNumber)}</strong></p>`
    : "";

  const trackingText = payload.trackingNumber
    ? `\nTracking number: ${payload.trackingNumber}`
    : "";

  const text = [
    `Hello ${payload.customerName},`,
    "",
    heading,
    message,
    "",
    `Order: ${payload.orderNumber}`,
    `Status: ${payload.status}`,
    "",
    "Items:",
    ...itemText,
    "",
    `Total: ${payload.currency} ${payload.total}`,
    trackingText,
    "",
    "Thank you for shopping with HimaCraft.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
      <h2>${heading}</h2>

      <p>Hello ${customerName},</p>
      <p>${message}</p>

      <div style="padding: 16px; background: #f7f7f7; border-radius: 8px;">
        <p><strong>Order number:</strong> ${orderNumber}</p>
        <p><strong>Status:</strong> ${status}</p>
        ${trackingHtml}
      </div>

      <h3>Order details</h3>

      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th align="left" style="padding: 10px;">Product</th>
            <th align="left" style="padding: 10px;">Quantity</th>
            <th align="left" style="padding: 10px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemHtml}
        </tbody>
      </table>

      <h3>Total: ${currency} ${payload.total}</h3>

      <p>Thank you for shopping with HimaCraft.</p>
      <p>HimaCraft Team</p>
    </div>
  `;

  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: payload.to,
    subject,
    text,
    html,
  });
}
