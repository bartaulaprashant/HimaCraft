
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { requireTrustedOrigin } from "../../middleware/require-trusted-origin.js";
import * as reviewController from "../reviews/review.controller.js";
import { Router } from "express";
import * as catalogController from "./catalog.controller.js"

const router = Router();

router.get("/", catalogController.list);
router.get("/slug/:slug", catalogController.getBySlug);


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
