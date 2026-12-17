import mongoose from "mongoose";

const blogCommentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    blogId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Blog",
      required: [true, "Blog ID is required"],
    },
    content: {
      type: String,
      required: [true, "Comment content is required"],
    },
    replyIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "BlogComment",
          default: null,
        },
      ],
      default: [],
    },
    isReply: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

blogCommentSchema.index({ blogId: 1 });
blogCommentSchema.index({ userId: 1 });
blogCommentSchema.index({ isPublished: 1 });
blogCommentSchema.index({ isReply: 1 });
blogCommentSchema.index({ createdAt: -1 });
blogCommentSchema.index({ blogId: 1, isPublished: 1 });
blogCommentSchema.index({ blogId: 1, createdAt: -1 });

const BlogComment = mongoose.model("BlogComment", blogCommentSchema);
export default BlogComment;
