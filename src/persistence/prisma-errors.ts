import { Prisma } from './generated/prisma/client.js';

/** Whether `error` is Prisma's unique-constraint violation (P2002). */
export function isUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}
