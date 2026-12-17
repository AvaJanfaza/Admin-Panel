import mongoose from "mongoose";
import Chat from "../../Modules/Chat/chatMd.js";

/**
 * Handles chat room subscriptions and membership verification.
 */
export const registerChatHandler = (io, socket) => {
  const { userId } = socket;

  // Join a single chat room
  socket.on("join_chat", async (data, callback) => {
    try {
      const chatId = data?.chatId || data;
      if (!chatId || !mongoose.Types.ObjectId.isValid(chatId)) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Invalid chat ID format" });
        }
        return;
      }

      // Verify user is a member of this chat
      const chat = await Chat.findById(chatId).select("members type").lean();
      if (!chat) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Chat not found" });
        }
        return;
      }

      const isMember = chat.members?.some(
        (m) => m.userId.toString() === userId.toString(),
      );

      if (!isMember) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "You are not a member of this chat",
          });
        }
        return;
      }

      const roomName = `chat:${chatId}`;
      socket.join(roomName);

      if (typeof callback === "function") {
        return callback({
          success: true,
          message: `Joined room ${roomName}`,
          chatId,
        });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });

  // Leave a chat room
  socket.on("leave_chat", (data, callback) => {
    try {
      const chatId = data?.chatId || data;
      if (chatId) {
        const roomName = `chat:${chatId}`;
        socket.leave(roomName);
        if (typeof callback === "function") {
          return callback({
            success: true,
            message: `Left room ${roomName}`,
            chatId,
          });
        }
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });

  // Bulk join multiple chat rooms (e.g. On initial client connect)
  socket.on("join_user_chats", async (chatIds, callback) => {
    try {
      if (!Array.isArray(chatIds)) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "chatIds must be an array",
          });
        }
        return;
      }

      const validIds = chatIds.filter((id) =>
        mongoose.Types.ObjectId.isValid(id),
      );

      // Verify user membership in batch
      const userChats = await Chat.find({
        _id: { $in: validIds },
        "members.userId": userId,
      })
        .select("_id")
        .lean();

      for (const chat of userChats) {
        socket.join(`chat:${chat._id.toString()}`);
      }

      if (typeof callback === "function") {
        return callback({
          success: true,
          joinedCount: userChats.length,
          chatIds: userChats.map((c) => c._id.toString()),
        });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });
};
