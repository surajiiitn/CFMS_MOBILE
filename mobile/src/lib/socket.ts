import { io, Socket } from "socket.io-client";
import type { ChatMsg } from "../types/cfms";
import {
  markBackendReachable,
  markBackendUnreachable,
  setSocketConnected,
  setSocketExpected,
} from "./connection";
import { SOCKET_URL } from "./config";

let socket: Socket | null = null;

const bindConnectionEvents = (targetSocket: Socket) => {
  targetSocket.off("connect");
  targetSocket.off("disconnect");
  targetSocket.off("connect_error");

  targetSocket.on("connect", () => {
    setSocketConnected(true);
    markBackendReachable();
  });

  targetSocket.on("disconnect", () => {
    setSocketConnected(false);
  });

  targetSocket.on("connect_error", () => {
    setSocketConnected(false);
    markBackendUnreachable();
  });
};

export const getSocket = () => socket;

export const connectSocket = (token: string) => {
  setSocketExpected(true);

  if (socket) {
    socket.auth = { token };

    if (!socket.connected) {
      socket.connect();
    }

    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 15000,
  });

  bindConnectionEvents(socket);

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    setSocketExpected(false);
    socket = null;
  }
};

export const joinWorkspaceRoom = (workspaceId: string) =>
  new Promise<void>((resolve, reject) => {
    if (!socket) return reject(new Error("Socket not connected"));

    socket.emit("workspace:join", { workspaceId }, (response: { success: boolean; message?: string }) => {
      if (!response?.success) {
        reject(new Error(response?.message || "Unable to join workspace"));
        return;
      }
      resolve();
    });
  });

export const leaveWorkspaceRoom = (workspaceId: string) => {
  if (!socket) return;
  socket.emit("workspace:leave", { workspaceId });
};

export const sendWorkspaceSocketMessage = (workspaceId: string, text: string) =>
  new Promise<ChatMsg>((resolve, reject) => {
    if (!socket) return reject(new Error("Socket not connected"));

    socket.emit(
      "workspace:message",
      { workspaceId, text },
      (response: { success: boolean; data?: ChatMsg; message?: string }) => {
        if (!response?.success || !response.data) {
          reject(new Error(response?.message || "Unable to send message"));
          return;
        }
        resolve(response.data);
      }
    );
  });
