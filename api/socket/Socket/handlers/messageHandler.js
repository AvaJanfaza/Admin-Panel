import mongoose from "mongoose";
import Message from "../../Modules/Message/messageMd.js";
import Chat from "../../Modules/Chat/chatMd.js";
import Media from "../../Modules/Media/mediaMd.js";
import fs from "fs";
import { __dirname } from "../../app.js";

/**
 * Handles real-time messaging events (sending, editing, deleting, read receipts).
 */
export const registerMessageHandler = (io, socket) => {
  const { userId } = socket;

  // 1. Send Message
  socket.on("send_message", async (data, callback) => {
    try {
      const { chatId, content = "", replyId = null, mediaIds = [] } = data || {};

      if (!chatId || !mongoose.Types.ObjectId.isValid(chatId)) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Invalid chat ID format" });
        }
        return;
      }

      if (!content.trim() && (!Array.isArray(mediaIds) || mediaIds.length === 0)) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "Message must have content or media attachments",
          });
        }
        return;
      }

      // Check chat existence and permissions
      const chat = await Chat.findById(chatId);
      if (!chat) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Chat not found" });
        }
        return;
      }

      const member = chat.members?.find(
        (m) => m.userId.toString() === userId.toString(),
      );

      if (!member) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "You are not a member of this chat",
          });
        }
        return;
      }

      if (chat.type === "channel" && member.role === "member") {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "Only channel admins can post messages",
          });
        }
        return;
      }

      // Create message in database
      const newMessage = await Message.create({
        chatId,
        senderId: userId,
        content: content.trim(),
        replyId: replyId && mongoose.Types.ObjectId.isValid(replyId) ? replyId : null,
        mediaIds: Array.isArray(mediaIds) ? mediaIds : [],
        seenUserIds: [userId],
      });

      // Update chat's lastMessageId
      await Chat.findByIdAndUpdate(chatId, { lastMessageId: newMessage._id });

      // Link media records to message & chat
      if (mediaIds && mediaIds.length > 0) {
        await Media.updateMany(
          { _id: { $in: mediaIds } },
          { messageId: newMessage._id, chatId },
        );
      }

      // Populate message details for clients
      const populatedMessage = await Message.findById(newMessage._id)
        .populate("senderId", "username fullName profilePics")
        .populate("mediaIds")
        .populate({
          path: "replyId",
          select: "content mediaIds senderId",
          populate: [
            { path: "senderId", select: "username fullName" },
            { path: "mediaIds" },
          ],
        });

      // Broadcast to all active sockets in this chat room
      io.to(`chat:${chatId}`).emit("new_message", populatedMessage);

      // Notify members who are not currently viewing the chat room
      chat.members.forEach((m) => {
        const memberUserId = m.userId.toString();
        if (memberUserId !== userId.toString()) {
          io.to(`user:${memberUserId}`).emit("chat_notification", {
            chatId,
            message: populatedMessage,
          });
        }
      });

      // Acknowledge back to sender
      if (typeof callback === "function") {
        return callback({ success: true, data: populatedMessage });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });

  // 2. Edit Message
  socket.on("edit_message", async (data, callback) => {
    try {
      const { messageId, content } = data || {};

      if (!messageId || !mongoose.Types.ObjectId.isValid(messageId)) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Invalid message ID format" });
        }
        return;
      }

      if (!content || !content.trim()) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Content cannot be empty" });
        }
        return;
      }

      const message = await Message.findById(messageId);
      if (!message) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Message not found" });
        }
        return;
      }

      if (message.senderId.toString() !== userId.toString()) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "You can only edit your own messages",
          });
        }
        return;
      }

      message.content = content.trim();
      await message.save();

      const updatedMessage = await Message.findById(messageId)
        .populate("senderId", "username fullName profilePics")
        .populate("mediaIds");

      // Broadcast updated message to room
      io.to(`chat:${message.chatId}`).emit("message_updated", updatedMessage);

      if (typeof callback === "function") {
        return callback({ success: true, data: updatedMessage });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });

  // 3. Delete Message
  socket.on("delete_message", async (data, callback) => {
    try {
      const { messageId } = data || {};

      if (!messageId || !mongoose.Types.ObjectId.isValid(messageId)) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Invalid message ID format" });
        }
        return;
      }

      const message = await Message.findById(messageId).populate("chatId");
      if (!message) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Message not found" });
        }
        return;
      }

      const chat = message.chatId;
      const userRole = chat?.members?.find(
        (m) => m.userId.toString() === userId.toString(),
      )?.role;

      // Authorization check
      const isSender = message.senderId.toString() === userId.toString();
      const isAdminOrOwner = userRole === "admin" || userRole === "owner";

      if (!isSender && !isAdminOrOwner) {
        if (typeof callback === "function") {
          return callback({
            success: false,
            message: "You don't have permission to delete this message",
          });
        }
        return;
      }

      // Delete message from database
      await Message.findByIdAndDelete(messageId);

      // Clean up associated media records and disk files
      const medias = await Media.find({ messageId });
      for (const m of medias) {
        const filePath = `${__dirname}/Public/${m.filename}`;
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      await Media.deleteMany({ messageId });

      // Update chat's lastMessageId if the deleted message was the last one
      if (chat.lastMessageId?.toString() === messageId.toString()) {
        const lastRemainingMessage = await Message.findOne({ chatId: chat._id })
          .sort("-createdAt")
          .select("_id");

        await Chat.findByIdAndUpdate(chat._id, {
          lastMessageId: lastRemainingMessage ? lastRemainingMessage._id : null,
        });
      }

      // Broadcast deletion to chat room
      io.to(`chat:${chat._id}`).emit("message_deleted", {
        messageId,
        chatId: chat._id.toString(),
      });

      if (typeof callback === "function") {
        return callback({
          success: true,
          message: "Message deleted successfully",
          messageId,
        });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });

  // 4. Mark Messages As Seen / Read Receipts
  socket.on("mark_as_seen", async (data, callback) => {
    try {
      const { chatId, messageIds } = data || {};

      if (!chatId || !mongoose.Types.ObjectId.isValid(chatId)) {
        if (typeof callback === "function") {
          return callback({ success: false, message: "Invalid chat ID format" });
        }
        return;
      }

      let targetIds = [];
      if (Array.isArray(messageIds) && messageIds.length > 0) {
        targetIds = messageIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
      } else {
        // If no messageIds passed, mark all unseen messages in this chat as seen
        const unseen = await Message.find({
          chatId,
          seenUserIds: { $ne: userId },
        }).select("_id");
        targetIds = unseen.map((m) => m._id);
      }

      if (targetIds.length > 0) {
        await Message.updateMany(
          { _id: { $in: targetIds } },
          { $addToSet: { seenUserIds: userId } },
        );

        // Notify other room members that messages have been seen
        socket.to(`chat:${chatId}`).emit("messages_seen", {
          chatId,
          userId,
          messageIds: targetIds.map((id) => id.toString()),
        });
      }

      if (typeof callback === "function") {
        return callback({
          success: true,
          seenCount: targetIds.length,
          messageIds: targetIds,
        });
      }
    } catch (error) {
      if (typeof callback === "function") {
        return callback({ success: false, message: error.message });
      }
    }
  });
};
