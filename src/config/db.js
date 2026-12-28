import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import config from "./env.js";
import * as schema from "../db/schema.js";

const pool = new pg.Pool({ connectionString: config.databaseUrl });

export const db = drizzle(pool, { schema });