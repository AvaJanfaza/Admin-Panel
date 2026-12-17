import { body, param, query } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";
import BlogComment from "./blogCommentMd.js";
import Blog from "../Blog/blogMd.js";

export const validateGetAll = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),

  query("sort")
    .optional()
    .isString()
    .withMessage("Sort parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = ["createdAt", "updatedAt", "isPublished"];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid sort field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  query("fields")
    .optional()
    .isString()
    .withMessage("Fields parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = [
        "content",
        "isPublished",
        "isReply",
        "createdAt",
        "userId",
        "blogId",
        "replyIds",
      ];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  query("populate")
    .optional()
    .isString()
    .withMessage("Populate parameter must be a string")
    .custom((value) => {
      const paths = value.split(",");
      const allowed = ["userId", "blogId", "replyIds"];
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

export const validateGetAllCommentsBlog = [
  param("id")
    .notEmpty()
    .withMessage("Blog ID is required")
    .isMongoId()
    .withMessage("Invalid blog ID format")
    .custom(async (id) => {
      const blog = await Blog.findById(id);
      if (!blog) throw new Error("Blog post not found");
      return true;
    }),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),

  query("sort")
    .optional()
    .isString()
    .withMessage("Sort parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = ["createdAt", "updatedAt"];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid sort field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  query("fields")
    .optional()
    .isString()
    .withMessage("Fields parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = ["content", "createdAt", "userId", "replyIds"];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

export const validateCreate = [
  body("blogId")
    .notEmpty()
    .withMessage("Blog ID is required")
    .isMongoId()
    .withMessage("Invalid blog ID format")
    .custom(async (id) => {
      const blog = await Blog.findById(id);
      if (!blog) throw new Error("Blog post not found");
      return true;
    }),

  body("content")
    .notEmpty()
    .withMessage("Comment content is required")
    .isString()
    .withMessage("Content must be a string")
    .isLength({ min: 3, max: 2000 })
    .withMessage("Content must be between 3 and 2000 characters")
    .trim(),

  handleValidationErrors,
];

export const validateReply = [
  param("id")
    .notEmpty()
    .withMessage("Parent comment ID is required")
    .isMongoId()
    .withMessage("Invalid parent comment ID format")
    .custom(async (id) => {
      const parent = await BlogComment.findById(id);
      if (!parent) throw new Error("Parent comment not found");
      return true;
    }),

  body("blogId")
    .notEmpty()
    .withMessage("Blog ID is required")
    .isMongoId()
    .withMessage("Invalid blog ID format")
    .custom(async (id) => {
      const blog = await Blog.findById(id);
      if (!blog) throw new Error("Blog post not found");
      return true;
    }),

  body("content")
    .notEmpty()
    .withMessage("Reply content is required")
    .isString()
    .withMessage("Content must be a string")
    .isLength({ min: 1, max: 2000 })
    .withMessage("Content must be between 1 and 2000 characters")
    .trim(),

  handleValidationErrors,
];

export const validateTogglePublish = [
  param("id")
    .notEmpty()
    .withMessage("Comment ID is required")
    .isMongoId()
    .withMessage("Invalid comment ID format"),
  handleValidationErrors,
];

export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Comment ID is required")
    .isMongoId()
    .withMessage("Invalid comment ID format"),
  handleValidationErrors,
];
