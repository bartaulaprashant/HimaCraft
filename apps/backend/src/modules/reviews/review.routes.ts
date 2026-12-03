
import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { requireTrustedOrigin } from "../../middleware/require-trusted-origin.js";

import * as reviewController from "./review.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("CUSTOMER"));

router.patch(
  "/:reviewId",
  requireTrustedOrigin,
  reviewController.update,
);

router.delete(
  "/:reviewId",
  requireTrustedOrigin,
  reviewController.remove,
);

export default router;
