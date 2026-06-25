import { useEffect, useRef, useCallback } from "react";

export function useWebSocket(listId: number | null, userId: number | null, onMessage: (msg: any) => void) {
  const wsRef = useRef<WebSocket | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    if (!listId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "subscribe", listId, userId }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        onMessageRef.current(msg);
      } catch {}
    };

    ws.onerror = () => {};

    return () => {
      ws.close();
    };
  }, [listId, userId]);

  return wsRef;
}
