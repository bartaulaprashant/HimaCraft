import { z } from "zod";

export const dashboardQuerySchema = z.object({
  period: z.enum(["7d", "30d", "90d"]).default("30d"),
}).strict();

export const auditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  action: z.string().trim().min(1).max(100).optional(),
  entity: z.string().trim().min(1).max(100).optional(),
  userId: z.string().uuid().optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
}).strict().refine(
  (query) =>
    !query.from ||
    !query.to ||
    new Date(query.from) <= new Date(query.to),
  {
    message: "'from' must be earlier than or equal to 'to'",
    path: ["from"],
  },
);

export type AuditLogsQuery = z.infer<typeof auditLogsQuerySchema>;

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;