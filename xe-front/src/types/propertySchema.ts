import { z } from 'zod';

export const propertySchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(155, 'Title must be 155 characters or less'),
  type: z.enum(['rent', 'buy', 'exchange', 'donation'], {
    message: 'Please select a type',
  }),
  area: z.string().min(1, 'Area is required'),
  placeId: z.string().min(1, 'Please select an area from the dropdown'),
  price: z
    .number({ message: 'Price must be a number' })
    .positive('Price must be a positive number'),
  description: z.string().optional(),
});

export type PropertyFormData = z.infer<typeof propertySchema>;
