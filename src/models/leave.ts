import { z } from "zod";

export type LeaveType = "vacation" | "sick" | "unpaid" | "other";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface Leave {
  id: number;
  employeeId: number;
  type: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  status: LeaveStatus;
  reason?: string | null;
}

export const leaveCreateSchema = z.object({
  employeeId: z.number().int().positive(),
  type: z.enum(["vacation", "sick", "unpaid", "other"]).default("vacation"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  reason: z.string().max(300).optional().nullable(),
});

export const leaveUpdateSchema = leaveCreateSchema.partial();