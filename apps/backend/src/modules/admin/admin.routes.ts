import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";

import * as adminController from "./admin.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

router.get("/dashboard", adminController.dashboard);
router.get("/analytics/sales", adminController.salesAnalytics);
router.get("/inventory/insights", adminController.inventoryInsights);
router.get("/audit-logs", adminController.auditLogs);

export default router;