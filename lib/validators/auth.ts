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