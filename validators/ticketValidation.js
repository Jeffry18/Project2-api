import { z } from "zod";


export const createTicketSchema = z.object({

  subject: z
    .string()
    .min(5)
    .max(100),

  description: z
    .string()
    .min(10)
    .max(2000)

});



export const updateTicketSchema = z.object({

  subject: z
    .string()
    .min(5)
    .max(100)
    .optional(),

  description: z
    .string()
    .min(10)
    .max(2000)
    .optional(),

  status: z
    .enum([
      "open",
      "in-progress",
      "closed"
    ])
    .optional(),

  resolution: z
    .string()
    .max(5000)
    .optional(),

});