import { z } from "zod";
export const serverEnvSchema = z.object({ DATABASE_URL: z.string().url(), BETTER_AUTH_SECRET: z.string().min(32), NEXT_PUBLIC_APP_URL: z.string().url() });
