import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import BlogComment from "./blogCommentMd.js";
import User from "../User/userMd.js";
import Blog from "../Blog/blogMd.js";

export const create = catchAsync(async (req, res, next) => {
  const { userId, role } = req;
  const isPublished = role === "admin" || role === "superAdmin";

  const comment = await BlogComment.create({
    ...req.body,
    userId,
    isReply: false,
    isPublished,
  });

  return res.status(201).json({
    success: true,
    message: isPublished
      ? "Comment Created Successfully"
      : "Comment Created Successfully, waiting for admin approval",
    data: comment,
  });
});

export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(BlogComment, req.query, req.role)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "blogId", select: "title slug" },
      { path: "userId", select: "fullName phoneNumber role" },
    ]);

  const result = await features.execute();
  return res.status(200).json(result);
});

export const getAllCommentsBlog = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(BlogComment, req.query, req.role)
    .addManualFilters({
      blogId: req.params.id,
      isPublished: true,
      isReply: false,
    })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "userId", select: "fullName role" },
      {
        path: "replyIds",
        populate: {
          path: "userId",
          select: "fullName role",
        },
      },
    ]);

  const result = await features.execute();
  return res.status(200).json(result);
});

export const changePublish = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const comment = await BlogComment.findById(id);
  if (!comment) {
    return next(new HandleERROR("Comment not found", 404));
  }

  comment.isPublished = !comment.isPublished;
  const newComment = await comment.save();
  return res.status(200).json({
    success: true,
    message: "isPublished updated",
    data: newComment,
  });
});

export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const comment = await BlogComment.findByIdAndDelete(id);
  if (!comment) {
    return next(new HandleERROR("Comment not found", 404));
  }

  if (comment.replyIds && comment.replyIds.length > 0) {
    await BlogComment.deleteMany({ _id: { $in: comment.replyIds } });
  }

  return res.status(200).json({
    success: true,
    message: "comment removed",
  });
});

export const reply = catchAsync(async (req, res, next) => {
  const { userId, role } = req;
  const { id } = req.params;

  const isPublished = role === "admin" || role === "superAdmin";

  const comment = await BlogComment.create({
    content: req.body.content,
    userId,
    isReply: true,
    isPublished,
    blogId: req.body.blogId,
  });

  await BlogComment.findByIdAndUpdate(id, { $push: { replyIds: comment._id } });

  return res.status(201).json({
    success: true,
    message: isPublished
      ? "Reply Created Successfully"
      : "Reply Created Successfully, waiting for admin approval",
    data: comment,
  });
});
