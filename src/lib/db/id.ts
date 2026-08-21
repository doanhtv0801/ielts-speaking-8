import { randomUUID } from "crypto";

/** Generates a new primary-key id. Centralized so we can swap strategies later. */
export function newId(): string {
  return randomUUID();
}
