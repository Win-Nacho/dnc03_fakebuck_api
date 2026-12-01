import { z } from 'zod';
import { bodyError, emailField, passwordField } from './credential-fields.js';

export const registerSchema = z.strictObject(
  {
    email: emailField,
    password: passwordField,
    displayName: z
      .string('Display name must be a string')
      .trim()
      .min(1, 'Display name must not be empty')
      .max(50, 'Display name must be at most 50 characters')
      .optional(),
  },
  { error: bodyError },
);

export type RegisterDto = z.infer<typeof registerSchema>;
