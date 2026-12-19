// Loads the catalog, reviews and ~3 months of orders. Run: npm run db:seed  (add -- --reset to wipe app data first).
// Plain Node (type stripping), so imports use explicit .ts paths and no "@/" aliases.
import { Pool } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as s from "../db/schema";