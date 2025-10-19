import { z } from "zod";

export interface Attendance {
  id: number;
  employeeId: number;
  date: string; // YYYY-MM-DD
  checkIn?: string | null; // HH:mm
  checkOut?: string | null; // HH:mm
}

export const attendanceCreateSchema = z.object({
  employeeId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkIn: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().nullable(),
  checkOut: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional().nullable(),
});

export const attendanceUpdateSchema = attendanceCreateSchema.partial();