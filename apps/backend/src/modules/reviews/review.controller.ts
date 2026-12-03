
import type { RequestHandler } from "express";

import { AppError } from "../../shared/errors/app-error.js";
import * as reviewService from "./review.service.js";

import {
  createReviewSchema,
  listProductReviewsQuerySchema,
  productReviewsParamsSchema,
  reviewIdParamsSchema,
  updateReviewSchema,
} from "./review.validation.js";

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

export const create: RequestHandler = async (req, res) => {
  const { productId } = productReviewsParamsSchema.parse(req.params);
  const input = createReviewSchema.parse(req.body);

  const review = await reviewService.createReview(
    getUserId(req),
    productId,
    input,
  );

  res.status(201).json({
    success: true,
    message: "Review submitted successfully",
    data: { review },
  });
};

export const update: RequestHandler = async (req, res) => {
  const { reviewId } = reviewIdParamsSchema.parse(req.params);
  const input = updateReviewSchema.parse(req.body);

  const review = await reviewService.updateReview(
    getUserId(req),
    reviewId,
    input,
  );

  res.status(200).json({
    success: true,
    message: "Review updated successfully",
    data: { review },
  });
};

export const remove: RequestHandler = async (req, res) => {
  const { reviewId } = reviewIdParamsSchema.parse(req.params);

  await reviewService.deleteReview(getUserId(req), reviewId);

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
};

export const listForProduct: RequestHandler = async (req, res) => {
  const { productId } = productReviewsParamsSchema.parse(req.params);
  const { page, limit } = listProductReviewsQuerySchema.parse(req.query);

  const result = await reviewService.listProductReviews(
    productId,
    page,
    limit,
  );

  res.status(200).json({
    success: true,
    data: result,
  });
};
