import { z } from "zod";

export const createPropertySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().positive("Price must be greater than zero"),
  location: z.string().min(2, "Location is required"),
  propertyType: z.string().min(2, "Property type is required"),
  imageUrl: z.string().url("Please provide a valid image URL").optional().or(z.literal("")),
  status: z.enum(["available", "unavailable"]).optional()
});

export const updatePropertySchema = createPropertySchema.partial();

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;