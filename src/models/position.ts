import { z } from "zod";

export interface Position {
  id: number;
  title: string;
  description?: string | null;
}

export const positionCreateSchema = z.object({
  title: z.string().min(2, "Título muito curto").max(100),
  description: z.string().max(200).optional().nullable(),
});

export const positionUpdateSchema = positionCreateSchema.partial();