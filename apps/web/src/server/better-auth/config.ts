import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { env } from "~/env";

const pool = new Pool({ connectionString: env.DATABASE_URL });

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: pool,
  emailAndPassword: {
    enabled: true,
  },
  onAPIError: {
    errorURL: "/",
  },
  socialProviders: {
    github: {
      clientId: env.BETTER_AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.BETTER_AUTH_GITHUB_CLIENT_SECRET,
      mapProfileToUser: (profile) => ({
        email: profile.email ?? `${profile.id}@github.placeholder.invalid`,
      }),
    },
  },
});

export type Session = typeof auth.$Infer.Session;
