import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    title: {
      type: String,
      required: [true, "Ticket title is required"],
      trim: true,
    },
    department: {
      type: String,
      enum: {
        values: ["support", "sales", "technical", "billing"],
        message: "{VALUE} is not a valid department",
      },
      default: "support",
    },
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "{VALUE} is not a valid priority",
      },
      default: "medium",
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "open", "answered", "closed"],
        message: "{VALUE} is not a valid status",
      },
      default: "pending",
    },
    messages: [
      {
        senderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: [true, "Sender ID is required"],
        },
        content: {
          type: String,
          required: [true, "Message content is required"],
          trim: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

ticketSchema.index({ userId: 1 });
ticketSchema.index({ status: 1 });
ticketSchema.index({ createdAt: -1 });

const Ticket = mongoose.model("Ticket", ticketSchema);
export default Ticket;
