/**
 * In-memory connection and presence state tracker.
 * Supports multi-device / multi-tab sessions per user (Map<userId, Set<socketId>>).
 */

class SocketState {
  constructor() {
    // Map of userId -> Set of active socket IDs
    this.userSockets = new Map();
    // Map of socketId -> userId (for quick reverse lookup on disconnect)
    this.socketUserMap = new Map();
  }

  /**
   * Add a socket connection for a user.
   *  true if this is the user's first connection (transitioning to online)
   */
  addUserSocket(userId, socketId) {
    const uId = userId.toString();
    if (!this.userSockets.has(uId)) {
      this.userSockets.set(uId, new Set());
    }
    const sockets = this.userSockets.get(uId);
    const isFirstConnection = sockets.size === 0;
    sockets.add(socketId);
    this.socketUserMap.set(socketId, uId);
    return isFirstConnection;
  }

  /**
   * Remove a socket connection on disconnect.
   */
  removeSocket(socketId) {
    const userId = this.socketUserMap.get(socketId);
    if (!userId) {
      return { userId: null, isOffline: false };
    }

    this.socketUserMap.delete(socketId);
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        this.userSockets.delete(userId);
        return { userId, isOffline: true };
      }
    }
    return { userId, isOffline: false };
  }

  /**
   * Check if a user has at least one active socket.
   */
  isUserOnline(userId) {
    const uId = userId.toString();
    return this.userSockets.has(uId) && this.userSockets.get(uId).size > 0;
  }

  /**
   * Get all active socket IDs for a given user.
   */
  getUserSockets(userId) {
    const uId = userId.toString();
    const sockets = this.userSockets.get(uId);
    return sockets ? Array.from(sockets) : [];
  }

  /**
   * Get all currently online user IDs.
   */
  getOnlineUserIds() {
    return Array.from(this.userSockets.keys());
  }
}

const socketState = new SocketState();
export default socketState;
