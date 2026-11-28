import type { ClientResponse } from '@tudormobile/airthings-shared';

export interface AirthingsClientOptions {
  /** Scope requested when obtaining an access token. */
  scope?: string;
  /** Units used when reading sensor values. */
  unit?: string;
  /** Optional custom fetch implementation (useful for testing). */
  fetch?: typeof globalThis.fetch;
}

export type AirthingsClientResult<T> = ClientResponse<T>;
export type AirthingsClientError = Extract<ClientResponse<never>, { success: false }>;

