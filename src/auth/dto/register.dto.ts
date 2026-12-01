import { z } from 'zod';

export const registerSchema = z.strictObject(
  {
    email: z
      .string('Email is required and must be a string')
      .trim()
      .toLowerCase()
      .pipe(z.email('Email must be a valid email address')),
    password: z
      .string('Password is required and must be a string')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .regex(
        /^[A-Za-z0-9*_!]+$/,
        'Password may only contain letters, digits, and the special characters * _ !',
      ),
    displayName: z
      .string('Display name must be a string')
      .trim()
      .min(1, 'Display name must not be empty')
      .max(50, 'Display name must be at most 50 characters')
      .optional(),
  },
  {
    error: (issue) =>
      issue.input === undefined
        ? 'Request body is required'
        : 'Request body must be a JSON object',
  },
);

export type RegisterDto = z.infer<typeof registerSchema>;
