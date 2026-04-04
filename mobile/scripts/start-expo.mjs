import { existsSync, readFileSync } from "fs";
import { networkInterfaces } from "os";
import { execSync, spawn } from "child_process";
import path from "path";
import process from "process";

const envFilePath = path.join(process.cwd(), ".env");

const parseEnvFile = (filePath) => {
  if (!existsSync(filePath)) {
    return {};
  }

  return readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .reduce((acc, line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        return acc;
      }

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex === -1) {
        return acc;
      }

      const key = trimmed.slice(0, separatorIndex).trim();
      const rawValue = trimmed.slice(separatorIndex + 1).trim();
      const value = rawValue.replace(/^(['"])(.*)\1$/, "$2");
      acc[key] = value;
      return acc;
    }, {});
};

const isLoopbackHost = (host) =>
  host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0";

const isPrivateIPv4 = (value) =>
  value.startsWith("192.168.") ||
  value.startsWith("10.") ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(value);

const getDefaultInterfaceName = () => {
  try {
    const output = execSync("route -n get default", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const match = output.match(/interface:\s+([^\s]+)/);
    return match?.[1] || null;
  } catch {
    return null;
  }
};

const pickFallbackHost = () => {
  const interfaces = networkInterfaces();
  const defaultInterfaceName = getDefaultInterfaceName();
  const defaultInterfaceAddress = defaultInterfaceName
    ? interfaces[defaultInterfaceName]?.find(
        (entry) => entry?.family === "IPv4" && !entry.internal
      )?.address
    : null;

  if (defaultInterfaceAddress) {
    return defaultInterfaceAddress;
  }

  const candidates = Object.values(interfaces).flat().filter(Boolean);
  const ipv4Candidates = candidates
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address);

  return ipv4Candidates.find(isPrivateIPv4) || ipv4Candidates[0] || "127.0.0.1";
};

const resolveExpoHost = () => {
  const fileEnv = parseEnvFile(envFilePath);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || fileEnv.EXPO_PUBLIC_API_URL;

  if (apiUrl) {
    try {
      const host = new URL(apiUrl).hostname;
      if (host && !isLoopbackHost(host)) {
        return host;
      }
    } catch {
      // Ignore invalid env and fall back to the current machine interfaces.
    }
  }

  return pickFallbackHost();
};

const expoHost = resolveExpoHost();
const expoArgs = ["expo", "start", "--lan", ...process.argv.slice(2)];

const child = spawn("npx", expoArgs, {
  cwd: process.cwd(),
  stdio: "inherit",
  env: {
    ...process.env,
    REACT_NATIVE_PACKAGER_HOSTNAME: expoHost,
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
