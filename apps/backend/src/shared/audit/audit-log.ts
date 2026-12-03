import type { Prisma } from "../../../generated/prisma/client.js";

export type AuditActor = {
  userId: string;
  ipAddress: string | null;
};

type AuditEntry = {
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

export async function writeAuditLog(
  tx: Prisma.TransactionClient,
  actor: AuditActor,
  entry: AuditEntry,
) {
  return tx.auditLog.create({
    data: {
      userId: actor.userId,
      ipAddress: actor.ipAddress,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      ...(entry.metadata !== undefined
        ? { metadata: entry.metadata }
        : {}),
    },
  });
}