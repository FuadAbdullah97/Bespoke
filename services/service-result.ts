/**
 * Shared result envelope for the service layer. Services never throw for
 * expected failure modes (not found, RLS denial, network error) — they
 * return a discriminated union so hooks/components can render loading,
 * success, and error states explicitly, per the PRD's error handling rules.
 */

export interface ServiceError {
  message: string;
  code?: string;
}

export type ServiceResult<T> = { data: T; error: null } | { data: null; error: ServiceError };

export function ok<T>(data: T): ServiceResult<T> {
  return { data, error: null };
}

export function fail<T>(message: string, code?: string): ServiceResult<T> {
  return { data: null, error: { message, code } };
}

/** Wraps a Postgrest-style `{ data, error }` response into a `ServiceResult`. */
export function fromPostgrest<T>(
  response: { data: T | null; error: { message: string; code?: string } | null },
  emptyMessage = "No data was returned.",
): ServiceResult<T> {
  if (response.error) {
    return fail(response.error.message, response.error.code);
  }
  if (response.data === null) {
    return fail(emptyMessage);
  }
  return ok(response.data);
}
