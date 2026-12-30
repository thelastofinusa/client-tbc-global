import * as z from "zod";

export const VISITOR_STATUSES = [
  "new",
  "contacted",
  "joined",
  "not_interested",
] as const;

export const visitorSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(100, "Full name must be at most 100 characters."),
  email: z
    .union([
      z.literal(""),
      z
        .email("Please enter a valid email address.")
        .max(100, "Email must be at most 100 characters."),
    ])
    .optional(),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be at most 20 characters.")
    .optional(),
  note: z
    .string()
    .trim()
    .max(500, "Note must be at most 500 characters.")
    .optional(),
  sessionId: z.string().min(1, "Session is required."),
});

export const visitorStatusSchema = z.enum(VISITOR_STATUSES);

export type VisitorInput = z.infer<typeof visitorSchema>;
export type VisitorStatus = z.infer<typeof visitorStatusSchema>;
