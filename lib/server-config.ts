/**
 * Server-side configuration for Next.js API route handlers.
 *
 * This module is imported ONLY in server-side files (route.ts, actions, etc.).
 * It reads REST_API_URL from process.env at runtime and throws if it is absent.
 *
 * NEVER import this from "use client" components.
 */

/**
 * Returns the REST API base URL with trailing slash stripped.
 * Throws at request time if the env variable is not set.
 */
export function getRestApiUrl(): string {
  const url = process.env.REST_API_URL;
  if (!url) {
    throw new Error("REST_API_URL environment variable is required");
  }
  return url.replace(/\/+$/, "");
}
