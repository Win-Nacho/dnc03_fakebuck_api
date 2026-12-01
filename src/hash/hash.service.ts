import { Injectable } from '@nestjs/common';
import { hash, verify, type Options } from '@node-rs/argon2';

/**
 * Argon2id with the OWASP minimum (19 MiB, 2 passes, 1 lane). The library
 * defaults match today; they're pinned so an upgrade can't change them.
 * Each hash stores its own parameters, so raising these later still
 * verifies existing hashes.
 */
const ARGON2_OPTIONS: Options = {
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

@Injectable()
export class HashService {
  /** Returns a PHC string (`$argon2id$v=19$m=...`) with a random salt. */
  hash(plain: string): Promise<string> {
    return hash(plain, ARGON2_OPTIONS);
  }

  /** `false` for a wrong password; never throws for a mismatch. */
  verify(hashed: string, plain: string): Promise<boolean> {
    return verify(hashed, plain);
  }
}
