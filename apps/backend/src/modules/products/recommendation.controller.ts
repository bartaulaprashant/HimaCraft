import type { RequestHandler } from "express";

import { AppError } from "../../shared/errors/app-error.js";
import * as recommendationService from "./recommendation.service.js";

import {
  recommendationProductParamsSchema,
  recommendationQuerySchema,
} from "./recommendation.validation.js";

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

export const popular: RequestHandler = async (req, res) => {
  const { limit } = recommendationQuerySchema.parse(req.query);

  const products = await recommendationService.getPopularProducts(limit);

  res.status(200).json({
    success: true,
    data: { products },
  });
};

export const related: RequestHandler = async (req, res) => {
  const { productId } = recommendationProductParamsSchema.parse(req.params);
  const { limit } = recommendationQuerySchema.parse(req.query);

  const products = await recommendationService.getRelatedProducts(
    productId,
    limit,
  );

  res.status(200).json({
    success: true,
    data: { products },
  });
};

export const forYou: RequestHandler = async (req, res) => {
  const { limit } = recommendationQuerySchema.parse(req.query);

  const products = await recommendationService.getPersonalizedProducts(
    getUserId(req),
    limit,
  );

  res.status(200).json({
    success: true,
    data: { products },
  });
};