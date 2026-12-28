import { PrismaClient } from "../../../generated/prisma/client";

export type CpmkSyncJobStatus = "queued" | "processing" | "completed" | "failed";

export async function createCpmkJob(prisma: PrismaClient, username: string | undefined) {
   return await prisma.sync_job.create({
      data: {
         id: crypto.randomUUID(),
         type: "cpmk-matakuliah",
         status: "queued",
         username,
      },
   });
}

export async function getCpmkJob(prisma: PrismaClient, jobId: string) {
   return await prisma.sync_job.findUnique({
      where: { id: jobId },
   });
}

export async function updateCpmkJob(prisma: PrismaClient, jobId: string, updates: { status?: CpmkSyncJobStatus; error?: string }) {
   return await prisma.sync_job.update({
      where: { id: jobId },
      data: {
         ...updates,
         ...(updates.status === "processing" && { started_at: new Date() }),
         ...(updates.status === "completed" && { completed_at: new Date() }),
         ...(updates.status === "failed" && { completed_at: new Date() }),
      },
   });
}

export async function getActiveJobByType(prisma: PrismaClient, type: string) {
   return await prisma.sync_job.findFirst({
      where: {
         type,
         status: { in: ["queued", "processing"] },
      },
      orderBy: { created_at: "desc" },
   });
}

export async function cancelCpmkJob(prisma: PrismaClient, jobId: string) {
   const job = await prisma.sync_job.findUnique({ where: { id: jobId } });

   if (!job || (job.status !== "queued" && job.status !== "processing")) {
      return null;
   }

   return await prisma.sync_job.update({
      where: { id: jobId },
      data: { status: "failed", error: "Dibatalkan oleh user", completed_at: new Date() },
   });
}
