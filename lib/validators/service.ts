import * as z from "zod";

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(100),
  slug: z.string().trim().min(3, "Slug must be at least 3 characters.").max(96),
  description: z
    .string()
    .trim()
    .max(240, "Description must be at most 240 characters.")
    .optional(),
  weekday: z.string().min(1, "Weekday is required."),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time like 14:00."),
  endTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time like 16:30."),
  location: z
    .object({
      name: z.string().optional(),
      mapProvider: z.string().optional(),
      mapUrl: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
  featured: z.boolean().optional(),
  attendanceEnabled: z.boolean().optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(1).optional(),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

export const serviceIdSchema = z.object({
  id: z.string().uuid("Invalid service ID."),
});

export type ServiceIdInput = z.infer<typeof serviceIdSchema>;
