import mongoose from "mongoose";
const commentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product ID is required"],
    },
    content: {
      type: String,
      required: [true, "Comment content is required"],
    },
    replyIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Comment",
          default: null,
        },
      ],
      default:[]
    },
    isReply: {
      type: Boolean,
      default: false,
    },
    rate: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating must be at most 5"],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isBought: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

commentSchema.index({ productId: 1 });
commentSchema.index({ userId: 1 });
commentSchema.index({ isPublished: 1 });
commentSchema.index({ isReply: 1 });
commentSchema.index({ createdAt: -1 });
commentSchema.index({ productId: 1, isPublished: 1 });
commentSchema.index({ productId: 1, createdAt: -1 });

const Comment = mongoose.model("Comment", commentSchema);
export default Comment;
