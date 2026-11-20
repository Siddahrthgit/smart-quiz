const ALLOWED_KHALTI_HOSTS = new Set(["dev.khalti.com", "khalti.com"]);

export function resolveKhaltiApiBaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const configured = env.KHALTI_API_BASE_URL?.trim();
  const candidate = configured || (env.NODE_ENV === "production" ? "" : "https://dev.khalti.com/api/v2");
  if (!candidate) return undefined;
  try {
    const parsed = new URL(candidate);
    if (
      (env.NODE_ENV === "production" && parsed.hostname !== "khalti.com") ||
      parsed.protocol !== "https:" ||
      !ALLOWED_KHALTI_HOSTS.has(parsed.hostname) ||
      parsed.pathname !== "/api/v2" ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      parsed.port
    ) return undefined;
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return undefined;
  }
}
