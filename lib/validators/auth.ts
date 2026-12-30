import * as z from "zod";

export const signUpSchema = z.object({
  firstName: z
    .string()
    .max(50, "First name must be at most 50 characters.")
    .or(z.literal("")),
  lastName: z
    .string()
    .max(50, "Last name must be at most 50 characters.")
    .or(z.literal("")),
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must be at most 100 characters."),
  consent: z.boolean().refine((val) => val === true, {
    message: "You must accept the privacy notice to continue.",
  }),
});

export const signInSchema = z.object({
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must be at most 100 characters."),
});

export const forgotPasswordRequestSchema = z.object({
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
});

export const forgotPasswordResetSchema = z.object({
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
  otp: z
    .string()
    .trim()
    .min(4, "Enter the code sent to your email.")
    .max(12, "Code is too long."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must be at most 100 characters."),
});

export const forgotPasswordSchema = z.discriminatedUnion("step", [
  forgotPasswordRequestSchema.extend({ step: z.literal("request") }),
  forgotPasswordResetSchema.extend({ step: z.literal("reset") }),
]);

export const verifyEmailSchema = z.object({
  email: z
    .email("Please enter a valid email address.")
    .min(1, "Email address is required.")
    .max(100, "Email must be at most 100 characters."),
  otp: z
    .string()
    .trim()
    .min(4, "Enter the code sent to your email.")
    .max(12, "Code is too long."),
});
