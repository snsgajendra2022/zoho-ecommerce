/** The backend puts the real reason in errorDescription. */
export async function apiError(res: Response, fallback: string): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.errorDescription || data?.errorMessage || data?.message || fallback;
}
