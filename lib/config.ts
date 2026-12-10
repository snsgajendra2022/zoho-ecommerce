/**
 * Centralized configuration.
 * REST_API_URL is the single source of truth for the internal REST backend.
 * It is read from the environment and must never be hardcoded here.
 */

const rawRestApiUrl = process.env.NEXT_PUBLIC_REST_API_URL || process.env.REST_API_URL;

if (!rawRestApiUrl) {
  throw new Error("REST_API_URL environment variable is required");
}

/** Normalised REST API base – trailing slash stripped. */
export const REST_API_URL = rawRestApiUrl.replace(/\/+$/, "");

const config = {
  /** REST API base URL (server-side or full absolute URL for SSR). */
  apiBaseUrl: REST_API_URL,
  restApiUrl: REST_API_URL,
  /** NextAuth base URL (no fallback to avoid silently broken auth). */
  nextAuthUrl: process.env.NEXTAUTH_URL,
};

export default config;
