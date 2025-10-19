import { z } from "zod";

export interface Department {
  id: number;
  name: string;
  managerId?: number | null; // optional reference to Employee
}

export const departmentCreateSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(100),
  managerId: z.number().int().positive().optional().nullable(),
});

export const departmentUpdateSchema = departmentCreateSchema.partial();