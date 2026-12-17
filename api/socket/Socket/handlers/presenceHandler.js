import socketState from "../socketState.js";

/**
 * Handles user presence, multi-device tracking, and online/offline status notifications.
 */
export const registerPresenceHandler = (io, socket) => {
  const { userId, user } = socket;

  // Auto-join private personal room for user-scoped events (notifications, direct updates)
  socket.join(`user:${userId}`);

  // Register socket connection in state
  const isFirstConnection = socketState.addUserSocket(userId, socket.id);

  if (isFirstConnection) {
    // Broadcast user online status to all connected clients
    socket.broadcast.emit("user_status_changed", {
      userId,
      status: "online",
      username: user.username,
    });
  }

  // Check online status of specific user IDs
  socket.on("check_user_status", (targetUserIds, callback) => {
    if (typeof callback !== "function") return;

    if (Array.isArray(targetUserIds)) {
      const statuses = {};
      for (const id of targetUserIds) {
        statuses[id] = socketState.isUserOnline(id);
      }
      return callback({ success: true, data: statuses });
    }

    if (typeof targetUserIds === "string") {
      const isOnline = socketState.isUserOnline(targetUserIds);
      return callback({ success: true, data: { [targetUserIds]: isOnline } });
    }

    callback({ success: false, message: "Invalid payload format" });
  });

  // Get list of all currently active/online user IDs
  socket.on("get_online_users", (callback) => {
    if (typeof callback !== "function") return;
    callback({
      success: true,
      data: socketState.getOnlineUserIds(),
    });
  });

  // Handle socket disconnect
  socket.on("disconnect", (reason) => {
    const { userId: disconnectedUserId, isOffline } =
      socketState.removeSocket(socket.id);

    if (disconnectedUserId && isOffline) {
      // User has closed all active tabs/devices
      io.emit("user_status_changed", {
        userId: disconnectedUserId,
        status: "offline",
        lastSeen: new Date(),
      });
    }
  });
};
