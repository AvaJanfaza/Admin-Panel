/**
 * Handles typing indicator events scoped per chat room.
 */
export const registerTypingHandler = (io, socket) => {
  const { userId, user } = socket;

  // User starts typing in a chat
  socket.on("typing_start", (data) => {
    const chatId = data?.chatId || data;
    if (!chatId) return;

    // Broadcast typing event to all other members currently in that chat room
    socket.to(`chat:${chatId}`).emit("user_typing", {
      chatId,
      userId,
      username: user.username,
      fullName: user.fullName,
    });
  });

  // User stops typing in a chat
  socket.on("typing_stop", (data) => {
    const chatId = data?.chatId || data;
    if (!chatId) return;

    socket.to(`chat:${chatId}`).emit("user_stop_typing", {
      chatId,
      userId,
    });
  });
};
