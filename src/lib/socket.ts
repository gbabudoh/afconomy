// WebSocket server setup for real-time market data, breaking news, and chat
// This runs as a separate process alongside Next.js

import { Server as SocketIOServer } from "socket.io";
import { createServer } from "http";

const PORT = parseInt(process.env.WS_PORT || "3100");

export function createWSServer() {
  const httpServer = createServer();
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
    pingInterval: 25000,
    pingTimeout: 60000,
  });

  // --- Market Data namespace ---
  const markets = io.of("/markets");
  markets.on("connection", (socket) => {
    console.log(`[Markets] Client connected: ${socket.id}`);

    socket.on("subscribe:exchange", (exchangeId: string) => {
      socket.join(`exchange:${exchangeId}`);
    });

    socket.on("subscribe:stock", (stockId: string) => {
      socket.join(`stock:${stockId}`);
    });

    socket.on("unsubscribe:exchange", (exchangeId: string) => {
      socket.leave(`exchange:${exchangeId}`);
    });

    socket.on("disconnect", () => {
      console.log(`[Markets] Client disconnected: ${socket.id}`);
    });
  });

  // --- Breaking News namespace ---
  const news = io.of("/news");
  news.on("connection", (socket) => {
    console.log(`[News] Client connected: ${socket.id}`);

    socket.on("subscribe:category", (category: string) => {
      socket.join(`category:${category}`);
    });

    socket.on("disconnect", () => {
      console.log(`[News] Client disconnected: ${socket.id}`);
    });
  });

  // --- Currencies namespace ---
  const currencies = io.of("/currencies");
  currencies.on("connection", (socket) => {
    console.log(`[Currencies] Client connected: ${socket.id}`);
    socket.join("rates");

    socket.on("disconnect", () => {
      console.log(`[Currencies] Client disconnected: ${socket.id}`);
    });
  });

  // --- AfDEC Chat namespace ---
  const chat = io.of("/afdec");
  chat.on("connection", (socket) => {
    console.log(`[AfDEC] Client connected: ${socket.id}`);

    socket.on("join:channel", (channelId: string) => {
      socket.join(`channel:${channelId}`);
    });

    socket.on("leave:channel", (channelId: string) => {
      socket.leave(`channel:${channelId}`);
    });

    socket.on("message", (data: { channelId: string; content: string; userId: string }) => {
      // TODO: persist to DB, validate user
      chat.to(`channel:${data.channelId}`).emit("message", {
        ...data,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("typing", (data: { channelId: string; userName: string }) => {
      socket.to(`channel:${data.channelId}`).emit("typing", data);
    });

    socket.on("reaction", (data: { messageId: string; emoji: string; channelId: string }) => {
      chat.to(`channel:${data.channelId}`).emit("reaction", data);
    });

    socket.on("disconnect", () => {
      console.log(`[AfDEC] Client disconnected: ${socket.id}`);
    });
  });

  httpServer.listen(PORT, () => {
    console.log(`[WS] Server running on port ${PORT}`);
  });

  return { io, markets, news, currencies, chat };
}

// Helper to broadcast market data updates (called from data ingestion workers)
export function broadcastStockUpdate(io: SocketIOServer, exchangeId: string, data: Record<string, unknown>) {
  io.of("/markets").to(`exchange:${exchangeId}`).emit("stock:update", data);
}

export function broadcastBreakingNews(io: SocketIOServer, article: Record<string, unknown>) {
  io.of("/news").emit("breaking", article);
}

export function broadcastCurrencyUpdate(io: SocketIOServer, rates: Record<string, unknown>[]) {
  io.of("/currencies").to("rates").emit("rates:update", rates);
}
