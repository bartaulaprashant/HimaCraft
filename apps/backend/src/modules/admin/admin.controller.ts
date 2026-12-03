import type { RequestHandler } from "express";

import * as adminService from "./admin.service.js";
import {
  auditLogsQuerySchema,
  dashboardQuerySchema,
} from "./admin.validation.js";

export const dashboard: RequestHandler = async (req, res) => {
  const query = dashboardQuerySchema.parse(req.query);
  const overview = await adminService.getDashboardOverview(query);

  res.status(200).json({
    success: true,
    data: overview,
  });
};

export const salesAnalytics: RequestHandler = async (req, res) => {
  const query = dashboardQuerySchema.parse(req.query);
  const analytics = await adminService.getSalesAnalytics(query);

  res.status(200).json({
    success: true,
    data: analytics,
  });
};

export const inventoryInsights: RequestHandler = async (_req, res) => {
  const insights = await adminService.getInventoryInsights();

  res.status(200).json({
    success: true,
    data: insights,
  });
};

export const auditLogs: RequestHandler = async (req, res) => {
  const query = auditLogsQuerySchema.parse(req.query);
  const result = await adminService.getAuditLogs(query);

  res.status(200).json({
    success: true,
    data: result,
  });
};