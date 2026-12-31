import * as z from "zod";

export const eventRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(100, "Full name must be at most 100 characters."),
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be at most 20 characters.")
    .optional(),
  partySize: z
    .number("Party size is required.")
    .int("Party size must be a whole number.")
    .min(1, "At least 1 person is required.")
    .max(10, "Party size must be at most 10."),
  answers: z.record(z.string(), z.string()).optional(),
  consent: z.literal(true, {
    error: "Please accept the Privacy Notice to continue.",
  }),
  turnstileToken: z.string().optional(),
});

export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;
