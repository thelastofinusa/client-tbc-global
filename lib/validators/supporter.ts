import * as z from "zod";

export const supporterPledgeSchema = z.object({
  type: z.enum(["partner", "sponsor"]),
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(120, "Full name must be at most 120 characters."),
  email: z
    .email("Please enter a valid email address.")
    .max(120, "Email must be at most 120 characters."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be at most 30 characters.")
    .optional(),
  plan: z.string().trim().max(60).optional(),
  projectId: z.string().trim().max(120).optional(),
  projectTitle: z.string().trim().max(160).optional(),
  notes: z
    .string()
    .trim()
    .max(1000, "Notes must be at most 1000 characters.")
    .optional(),
  company: z.string().optional(),
  consent: z.literal(true, {
    error: "Please accept the Privacy Notice to continue.",
  }),
});

export type SupporterPledgeInput = z.infer<typeof supporterPledgeSchema>;
