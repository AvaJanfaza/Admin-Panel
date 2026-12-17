import { Server } from "socket.io";
import { socketAuth } from "./socketAuth.js";
import { registerPresenceHandler } from "./handlers/presenceHandler.js";
import { registerChatHandler } from "./handlers/chatHandler.js";
import { registerTypingHandler } from "./handlers/typingHandler.js";
import { registerMessageHandler } from "./handlers/messageHandler.js";

let io = null;

/**
 * Initialize Socket.IO with HTTP Server.
 */
export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PATCH", "DELETE"],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 1e7, // 10 MB
  });

  // JWT Authentication middleware
  io.use(socketAuth);

  // Client connection lifecycle
  io.on("connection", (socket) => {
    // Register modular event handlers
    registerPresenceHandler(io, socket);
    registerChatHandler(io, socket);
    registerTypingHandler(io, socket);
    registerMessageHandler(io, socket);

    socket.on("error", (err) => {
      console.error(`Socket error [${socket.id}]:`, err);
    });
  });

  console.log("Socket.IO initialized successfully");
  return io;
};

/**
 * Retrieve the active Socket.IO server instance anywhere in the app.
 */
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized yet!");
  }
  return io;
};

/**
 * Helper to emit an event to all connected sockets of a specific user.
 */
export const emitToUser = (userId, event, data) => {
  if (io && userId) {
    io.to(`user:${userId.toString()}`).emit(event, data);
  }
};

/**
 * Helper to emit an event to all members in a chat room.
 */
export const emitToChat = (chatId, event, data) => {
  if (io && chatId) {
    io.to(`chat:${chatId.toString()}`).emit(event, data);
  }
};

export default { initSocket, getIO, emitToUser, emitToChat };
