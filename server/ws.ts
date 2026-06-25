import { WebSocketServer, WebSocket } from "ws";
import { IncomingMessage } from "http";
import { Server } from "http";

interface SubscribedClient extends WebSocket {
  listId?: number;
  userId?: number;
}

let wss: WebSocketServer;

export function setupWebSocket(server: Server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws: SubscribedClient, req: IncomingMessage) => {
    ws.on("message", (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === "subscribe" && msg.listId) {
          ws.listId = msg.listId;
          ws.userId = msg.userId;
        }
      } catch {}
    });

    ws.on("error", () => {});
  });
}

export function broadcastToList(listId: number, message: object, excludeUserId?: number) {
  if (!wss) return;
  const payload = JSON.stringify(message);
  wss.clients.forEach((client) => {
    const c = client as SubscribedClient;
    if (c.readyState === WebSocket.OPEN && c.listId === listId && c.userId !== excludeUserId) {
      c.send(payload);
    }
  });
}
