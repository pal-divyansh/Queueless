"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import type { Queue, QueueToken } from "@/lib/types";

export function useQueueSocket(
  queueId: string | undefined,
  onQueueUpdate?: (queue: Queue) => void,
  onTokenUpdate?: (token: QueueToken) => void
) {
  useEffect(() => {
    if (!queueId) return;
    const socket = getSocket();

    socket.emit("queue:subscribe", queueId);

    const handleQueue = (queue: Queue) => onQueueUpdate?.(queue);
    const handleToken = (token: QueueToken) => onTokenUpdate?.(token);

    socket.on("queue:update", handleQueue);
    socket.on("token:update", handleToken);

    return () => {
      socket.emit("queue:unsubscribe", queueId);
      socket.off("queue:update", handleQueue);
      socket.off("token:update", handleToken);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueId]);
}
