const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const VALID_PROTOCOLS = new Set(["http:", "https:"]);

export const normalizeExternalUrl = (value?: string | null) => {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const candidate = SCHEME_PATTERN.test(raw) ? raw : `https://${raw}`;

  try {
    const parsed = new URL(candidate);
    if (!VALID_PROTOCOLS.has(parsed.protocol)) {
      return "";
    }

    return parsed.toString();
  } catch {
    return "";
  }
};
