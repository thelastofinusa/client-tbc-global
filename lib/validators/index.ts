import * as z from "zod";
import { signInSchema, signUpSchema } from "./auth";

export const schema = {
  "sign-up": signUpSchema,
  "sign-in": signInSchema,
} satisfies Record<string, z.ZodType>;

export type SchemaKey = keyof typeof schema;

export type SchemaType = {
  [K in SchemaKey]: z.infer<(typeof schema)[K]>;
};