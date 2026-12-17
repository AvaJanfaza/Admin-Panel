import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import mongoose from "mongoose";
import fs from "fs";
import Blog from "./blogMd.js";
import { __dirname } from "../../app.js";
import BlogComment from "../BlogComment/blogCommentMd.js";

export const getAll = catchAsync(async (req, res, next) => {
  const condition =
    req?.role === "admin" || req?.role === "superAdmin"
      ? {}
      : { isPublished: true };

  const features = new ApiFeatures(Blog, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .search(["title", "description", "summary"])
    .sort()
    .limitFields()
    .paginate()
    .populate([{ path: "authorId", select: "fullName role" }]);

  const result = await features.execute();
  return res.status(200).json(result);
});

export const getOne = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const isMongoId = mongoose.Types.ObjectId.isValid(id);
  const queryObj = isMongoId ? { _id: id } : { slug: id };

  const condition =
    req?.role === "admin" || req?.role === "superAdmin"
      ? queryObj
      : { ...queryObj, isPublished: true };

  const features = new ApiFeatures(Blog, req.query, req.role)
    .addManualFilters(condition)
    .filter()
    .sort()
    .limitFields()
    .paginate()
    .populate([{ path: "authorId", select: "fullName role" }]);

  const result = await features.execute();
  
  if (!result || (Array.isArray(result.data) && result.data.length === 0) || !result.data) {
    return next(new HandleERROR("Blog post not found", 404));
  }

  return res.status(200).json(result);
});

export const create = catchAsync(async (req, res, next) => {
  const authorId = req.userId || null;
  const blog = await Blog.create({
    ...req.body,
    authorId,
  });

  return res.status(201).json({
    success: true,
    message: "Blog Created Successfully",
    data: blog,
  });
});

export const update = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const isMongoId = mongoose.Types.ObjectId.isValid(id);
  const queryObj = isMongoId ? { _id: id } : { slug: id };

  const blog = await Blog.findOne(queryObj);
  if (!blog) {
    return next(new HandleERROR("Blog post not found", 404));
  }

  if (blog.image && req.body.image && blog.image !== req.body.image) {
    if (fs.existsSync(`${__dirname}/Public/${blog.image}`)) {
      fs.unlinkSync(`${__dirname}/Public/${blog.image}`);
    }
  }

  const updatedBlog = await Blog.findOneAndUpdate(queryObj, req.body, {
    new: true,
    runValidators: true,
  });

  return res.status(200).json({
    success: true,
    message: "Blog updated Successfully",
    data: updatedBlog,
  });
});

export const remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const isMongoId = mongoose.Types.ObjectId.isValid(id);
  const queryObj = isMongoId ? { _id: id } : { slug: id };

  const blog = await Blog.findOne(queryObj);
  if (!blog) {
    return next(new HandleERROR("Blog post not found", 404));
  }

  if (blog.image && fs.existsSync(`${__dirname}/Public/${blog.image}`)) {
    fs.unlinkSync(`${__dirname}/Public/${blog.image}`);
  }

  // Delete comments associated with this blog
  await BlogComment.deleteMany({ blogId: blog._id });

  // Delete the blog post (this will trigger post("findOneAndDelete") for SEO removal)
  await Blog.findOneAndDelete(queryObj);

  return res.status(200).json({
    success: true,
    message: "Blog deleted Successfully",
  });
});
