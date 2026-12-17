import ApiFeatures, { catchAsync } from "vanta-api";
import Comment from "./commentMd.js";
import User from "../User/userMd.js";
import Product from "../Product/productMd.js";
export const create = catchAsync(async (req, res, next) => {
  const { userId } = req;
  const user = await User.findById(userId);
  const isBought = !!user.boughtProductIds?.find(
    (item) => item.toString() == req.body.productId.toString(),
  );
  const isRated = !!user.ratedProductIds?.find(
    (item) => item.toString() == req.body.productId.toString(),
  );
  const comment = await Comment.create({
    ...req.body,
    isPublished: false,
    userId,
    isReply: false,
    isBought,
  });
  if (comment?.rate && isBought && !isRated) {
    user.ratedProductIds.push(req.body.productId);
    await user.save();
    const pr = await Product.findById(req.body.productId);
    pr.ratingAvg =
      (pr.ratingAvg * pr.ratingCount + comment.rate) / (pr.ratingCount + 1);
    pr.ratingCount++;
    await pr.save();
  }
  return res.status(201).json({
    success: true,
    message: "Comment Created Successfully",
  });
});

export const getAll = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Comment, req.query, req.role)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "productId", select: "title" },
      { path: "userId", select: "fullName phoneNumber role" },
    ]);
  const result = await features.execute();
  return res.status(200).json(result);
});

export const getAllCommentsProduct = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(Comment, req.query, req.role)
    .addManualFilters({
      productId: req.params.id,
      isPublished: true,
      isReply: false,
    })
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([
      { path: "productId", select: "title" },
      { path: "userId", select: "fullName phoneNumber role" },
      { path: "replyIds" },
    ]);
  const result = await features.execute();
  return res.status(200).json(result);
});

export const changePublish = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const comment = await Comment.findById(id);
  comment.isPublished = !comment.isPublished;
  const newComment = await comment.save();
  return res.status(200).json({
    success: true,
    message: "is Published updated",
    data: newComment,
  });
});
export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const comment = await Comment.findByIdAndDelete(id);
  if (comment.replyIds.length > 0) {
    await Comment.deleteMany({ _id: { $in: comment.replyIds } });
  }
  return res.status(200).json({
    success: true,
    message: "comment removed",
  });
});

export const reply = catchAsync(async (req, res, next) => {
  const { userId, role } = req;
  const { id } = req.params;

  const comment = await Comment.create({
    content: req.body.content,
    userId,
    isReply: true,
    isBought: false,
    isPublished: role !== "user",
    productId: req.body.productId,
  });
  await Comment.findByIdAndUpdate(id, { $push: { replyIds: comment._id } });
  return res.status(201).json({
    success: true,
    message: "reply created Successfully",
    data: comment,
  });
});



