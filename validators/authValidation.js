import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(50),

  email: z.string().email("Invalid email"),

  password: z.string().min(6, "Password must be at least 6 characters"),

  organizationId: z.string().regex(/^[0-9a-fA-F]{24}$/,"Invalid ObjectId"),
});

export const loginSchema = z.object({
  email: z.string().email(),

  password: z.string().min(1, "Password is required"),
});
