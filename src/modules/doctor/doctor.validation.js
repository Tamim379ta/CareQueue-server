import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const idSchema = z.uuid();
export const dateSchema = z.iso.date();

export const doctorSchema = z.object({
  email: z.email(),
  specialty: z.string().min(2),
  fee: z.number().int().positive(),
});

export const scheduleSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: time,
    endTime: time,
    slotMinutes: z.number().int().min(5).max(60),
  })
  .refine((s) => s.startTime < s.endTime, "startTime must be before endTime");