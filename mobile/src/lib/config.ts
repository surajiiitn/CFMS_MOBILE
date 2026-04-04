import Constants from "expo-constants";
import { Platform } from "react-native";

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const extractHost = (value?: string | null) => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const normalized = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  const [hostWithPort] = normalized.split(/[/?#]/);
  const [host] = hostWithPort.split(":");
  return host || null;
};

const isLoopbackHost = (host: string) =>
  host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0";

const deriveDevHost = () => {
  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    Constants.linkingUri,
    Constants.experienceUrl,
  ];

  for (const candidate of candidates) {
    const host = extractHost(candidate);
    if (host && !isLoopbackHost(host)) {
      return host;
    }
  }

  return null;
};

const deriveDefaultApiUrl = () => {
  const devHost = deriveDevHost();
  if (devHost) {
    return `http://${devHost}:5050/api`;
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:5050/api";
  }

  return "http://127.0.0.1:5050/api";
};

const resolveConfiguredUrl = (value?: string | null) => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);

    if (isLoopbackHost(url.hostname)) {
      const devHost = deriveDevHost();
      if (!devHost) {
        return null;
      }

      url.hostname = devHost;
    }

    return trimTrailingSlash(url.toString());
  } catch {
    return null;
  }
};

export const API_BASE_URL =
  resolveConfiguredUrl(process.env.EXPO_PUBLIC_API_URL) || deriveDefaultApiUrl();

const defaultSocketUrl = API_BASE_URL.endsWith("/api")
  ? API_BASE_URL.slice(0, -4)
  : API_BASE_URL;

export const SOCKET_URL =
  resolveConfiguredUrl(process.env.EXPO_PUBLIC_SOCKET_URL) || defaultSocketUrl;
