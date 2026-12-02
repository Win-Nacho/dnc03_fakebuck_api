import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Opens a route (or every route of a controller) to callers without an
 * access token. `AuthGuard` is global, so every route needs a token unless
 * it has this.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
