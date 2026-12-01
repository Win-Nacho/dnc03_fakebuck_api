import { z } from 'zod';
import { bodyError, emailField, passwordField } from './credential-fields.js';

export const loginSchema = z.strictObject(
  {
    email: emailField,
    password: passwordField,
  },
  { error: bodyError },
);

export type LoginDto = z.infer<typeof loginSchema>;
