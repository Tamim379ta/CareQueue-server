import { z } from "zod";

export const bookSchema = z.object({
  doctorId: z.uuid(),
  date: z.iso.date(),
  slotTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});