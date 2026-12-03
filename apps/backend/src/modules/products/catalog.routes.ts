
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import * as recommendationController from "./recommendation.controller.js";
import { requireTrustedOrigin } from "../../middleware/require-trusted-origin.js";
import * as reviewController from "../reviews/review.controller.js";
import { Router } from "express";
import * as catalogController from "./catalog.controller.js"

const router = Router();

router.get("/", catalogController.list);
router.get("/slug/:slug", catalogController.getBySlug);


// Product recommendations

router.get(
  "/recommendations/popular",
  recommendationController.popular,
);

router.get(
  "/recommendations/for-you",
  authenticate,
  authorize("CUSTOMER"),
  recommendationController.forYou,
);

router.get(
  "/:productId/related",
  recommendationController.related,
);

// Public product reviews
router.get(
  "/:productId/reviews",
  reviewController.listForProduct,
);

// Customer review submission
router.post(
  "/:productId/reviews",
  authenticate,
  authorize("CUSTOMER"),
  requireTrustedOrigin,
  reviewController.create,
);
export default router;
