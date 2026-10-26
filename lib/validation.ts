import { z } from "zod";
import { school } from "./school";
export const enquirySchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name.").max(100),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone number.")
      .max(25, "Please enter a valid phone number.")
      .regex(/^\+?[\d\s()-]+$/, "Please enter a valid phone number.")
      .refine(
        (v) =>
          v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15,
        "Please enter a valid phone number.",
      ),
    email: z
      .email("Please enter a valid email address.")
      .max(254)
      .transform((v) => v.toLowerCase()),
    location: z
      .string()
      .trim()
      .min(5, "Please share your exact location.")
      .max(500),
    quantity: z.number().int().min(1).max(school.maxChildren),
    requestType: z.enum([
      "School visit & consultation",
      "Complimentary trial session",
      "Admission enquiry",
    ]),
    transport: z.boolean(),
    consent: z.literal(true, {
      error: "Please agree to be contacted about your enquiry.",
    }),
    website: z.string().max(0).optional(),
  })
  .strict();
export type EnquiryInput = z.infer<typeof enquirySchema>;
