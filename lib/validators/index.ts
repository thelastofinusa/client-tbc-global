import * as z from "zod";
import { forgotPasswordSchema, signInSchema, signUpSchema } from "./auth";

export const schema = {
  "sign-in": signInSchema,
  "sign-up": signUpSchema,
  "forgot-password": forgotPasswordSchema,
} as const;

export type SchemaKey = keyof typeof schema;

export type SchemaType = {
  [K in SchemaKey]: z.infer<(typeof schema)[K]>;
};
