const LOCAL_API_BASE = "http://127.0.0.1:8000/users/api";

function normalizeApiBase(raw: string): string {
  return raw.replace(/\/$/, "");
}

/** Client / build-time base from `NEXT_PUBLIC_API_URL`. */
export function getConfiguredApiBaseUrl(): string {
  return normalizeApiBase(process.env.NEXT_PUBLIC_API_URL ?? LOCAL_API_BASE);
}

/** Server runtime base: `API_URL` overrides inlined `NEXT_PUBLIC_*` for SSR. */
function getServerApiBaseUrl(): string {
  return normalizeApiBase(
    process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? LOCAL_API_BASE,
  );
}

function originFromApiBase(raw: string): string {
  if (raw.includes("/users/api")) {
    return raw.replace(/\/users\/api$/, "");
  }
  return raw;
}

/** Derives `http://host:port` from the active API base URL. */
export function getApiOrigin(): string {
  const raw =
    typeof window === "undefined"
      ? getServerApiBaseUrl()
      : getConfiguredApiBaseUrl();
  return originFromApiBase(raw);
}

/** User-facing hint when blog SSR still points at localhost in production. */
export function blogApiLoadFailureMessage(): string {
  if (typeof window === "undefined" && process.env.NODE_ENV === "production") {
    const base = getServerApiBaseUrl();
    if (/127\.0\.0\.1|localhost/i.test(base)) {
      return "Blog posts could not be loaded. Set NEXT_PUBLIC_API_URL to your backend (for example https://fleetflow-backend-zr0z.onrender.com/users/api) on the frontend host, redeploy, then refresh.";
    }
  }
  return "We could not reach the blog API. Check that the backend is running and reachable, then refresh this page.";
}
