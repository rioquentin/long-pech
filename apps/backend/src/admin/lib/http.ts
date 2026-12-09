// Shared fetch helper for the admin extensions' calls to our admin API routes.
// The admin is authenticated by its session cookie.

export async function request<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const json: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      json && typeof json === "object" && "message" in json
        ? String(json.message)
        : `Erreur ${response.status}`
    throw new Error(message)
  }
  return json as T
}
