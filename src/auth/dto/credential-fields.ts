import { z } from 'zod';

/**
 * Field rules shared by register and login. Login checks the same rules as
 * register, so a password register would reject is rejected here too: a
 * change to these rules changes both endpoints at once.
 */
export const emailField = z
  .string('Email is required and must be a string')
  .trim()
  .toLowerCase()
  .pipe(z.email('Email must be a valid email address'));

export const passwordField = z
  .string('Password is required and must be a string')
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(
    /^[A-Za-z0-9*_!]+$/,
    'Password may only contain letters, digits, and the special characters * _ !',
  );

/** Message for a body that is missing or not a JSON object. */
export const bodyError = (issue: { input: unknown }) =>
  issue.input === undefined
    ? 'Request body is required'
    : 'Request body must be a JSON object';
