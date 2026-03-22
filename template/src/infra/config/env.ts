import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const schema = z.object({
  PORT: z.string(),
  NODE_ENV: z.enum(["development", "production", "test"]),
});

export const env = schema.parse(process.env);
