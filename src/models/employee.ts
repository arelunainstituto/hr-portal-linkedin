import { z } from "zod";

export interface Employee {
  id: number;
  name: string;
  email: string;
  hireDate: string; // ISO date string
  deptId?: number | null;
  positionId?: number | null;
  salary?: number; // monthly base salary
}

export const employeeCreateSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(100),
  email: z.string().email(),
  hireDate: z.string().min(10, "Data inválida"),
  deptId: z.number().int().positive().optional().nullable(),
  positionId: z.number().int().positive().optional().nullable(),
  salary: z.number().nonnegative().optional(),
});

export const employeeUpdateSchema = employeeCreateSchema.partial();