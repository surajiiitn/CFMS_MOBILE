import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { pingBackend } from "../lib/api";
import {
  type ConnectionSnapshot,
  getConnectionSnapshot,
  setBrowserOnline,
  subscribeConnection,
} from "../lib/connection";

type ConnectionContextValue = ConnectionSnapshot & {
  checking: boolean;
  lastCheckedAt: number | null;
  checkNow: () => Promise<void>;
};

const ConnectionContext = createContext<ConnectionContextValue | undefined>(undefined);

export const ConnectionProvider = ({ children }: { children: React.ReactNode }) => {
  const [snapshot, setSnapshot] = useState<ConnectionSnapshot>(getConnectionSnapshot());
  const [checking, setChecking] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const inFlightCheckRef = useRef<Promise<void> | null>(null);

  const checkNow = useCallback(async () => {
    if (inFlightCheckRef.current) {
      return inFlightCheckRef.current;
    }

    setChecking(true);

    const pendingCheck = (async () => {
      try {
        await pingBackend();
      } finally {
        setChecking(false);
        setLastCheckedAt(Date.now());
        inFlightCheckRef.current = null;
      }
    })();

    inFlightCheckRef.current = pendingCheck;
    return pendingCheck;
  }, []);

  useEffect(() => subscribeConnection(setSnapshot), []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected) && state.isInternetReachable !== false;
      setBrowserOnline(online);
      if (online) {
        checkNow().catch(() => null);
      }
    });

    return unsubscribe;
  }, [checkNow]);

  useEffect(() => {
    checkNow().catch(() => null);

    const interval = globalThis.setInterval(() => {
      checkNow().catch(() => null);
    }, 15000);

    return () => {
      globalThis.clearInterval(interval);
    };
  }, [checkNow]);

  const value = useMemo(
    () => ({
      ...snapshot,
      checking,
      lastCheckedAt,
      checkNow,
    }),
    [snapshot, checking, lastCheckedAt, checkNow]
  );

  return <ConnectionContext.Provider value={value}>{children}</ConnectionContext.Provider>;
};

export const useConnection = () => {
  const context = useContext(ConnectionContext);
  if (!context) throw new Error("useConnection must be used within ConnectionProvider");
  return context;
};
