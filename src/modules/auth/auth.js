import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../../config/db.js";
import * as schema from "../../db/schema.js";
import config from "../../config/env.js";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true },
  trustedOrigins: [config.clientUrl],
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "PATIENT", input: false },
      phone: { type: "string", required: false },
    },
  },
});