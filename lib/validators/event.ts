import * as z from "zod";

const validDateString = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => !Number.isNaN(Date.parse(value)), message);

export const eventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(120, "Title must be at most 120 characters."),
  slug: z
    .string()
    .trim()
    .max(96, "Slug must be at most 96 characters.")
    .optional(),
  summary: z
    .string()
    .trim()
    .min(1, "Summary is required.")
    .max(260, "Summary must be at most 260 characters."),
  expression: z.string().trim().max(120).optional().nullable(),
  startsAt: validDateString("Invalid start date."),
  endsAt: validDateString("Invalid end date."),
  venue: z.string().trim().min(1, "Venue is required."),
  location: z
    .object({
      name: z.string().optional(),
      mapProvider: z.string().optional(),
      mapUrl: z.string().url().optional().or(z.literal("")),
    })
    .optional()
    .nullable(),
  registrationEnabled: z.boolean().optional(),
  registrationClosesAt: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || !Number.isNaN(Date.parse(value)),
      "Invalid registration close date.",
    )
    .optional()
    .nullable(),
  capacity: z.number().int().min(1).optional().nullable(),
  about: z.array(z.string()).optional().nullable(),
  bannerImage: z
    .object({
      url: z.string().url().optional().or(z.literal("")),
      alt: z.string().optional(),
    })
    .optional()
    .nullable(),
  featured: z.boolean().optional(),
  isCancelled: z.boolean().optional(),
});

export type EventInput = z.infer<typeof eventSchema>;

export const eventIdSchema = z.object({
  id: z.string().uuid("Invalid event ID."),
});

export type EventIdInput = z.infer<typeof eventIdSchema>;
