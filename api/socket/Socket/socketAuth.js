import jwt from "jsonwebtoken";
import User from "../Modules/User/userMd.js";

/**
 * Socket.IO Handshake Authentication Middleware.
 * Extracts and verifies JWT from handshake auth token or authorization header.
 */
export const socketAuth = async (socket, next) => {
  try {
    // Check auth object first, then headers
    let token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.split(" ")?.at(1) ||
      socket.handshake.query?.token;

    if (!token) {
      return next(new Error("Authentication error: Token not provided"));
    }

    // Strip "Bearer " prefix if accidentally passed inside auth.token
    if (token.startsWith("Bearer ")) {
      token = token.slice(7).trim();
    }

    const decoded = jwt.verify(token, process.env.SECRET_JWT);
    if (!decoded || !decoded._id) {
      return next(new Error("Authentication error: Invalid token payload"));
    }

    const user = await User.findById(decoded._id)
      .select("username fullName profilePics")
      .lean();

    if (!user) {
      return next(new Error("Authentication error: User not found"));
    }

    // Attach user info to socket
    socket.userId = user._id.toString();
    socket.user = {
      _id: user._id.toString(),
      username: user.username,
      fullName: user.fullName || "",
      profilePics: user.profilePics || [],
    };

    next();
  } catch (error) {
    return next(new Error(`Authentication error: ${error.message}`));
  }
};
