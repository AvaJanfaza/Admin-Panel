import { body, param, query } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";
import Blog from "./blogMd.js";

export const validateGetAll = [
  query("q")
    .optional()
    .isString()
    .withMessage("Search term must be a string")
    .trim(),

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
      const allowed = ["title", "slug", "createdAt", "updatedAt", "isPublished"];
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
        "title",
        "description",
        "summary",
        "image",
        "authorId",
        "isPublished",
        "slug",
        "tags",
        "createdAt",
        "updatedAt",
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
      const allowed = ["authorId"];
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Blog ID or slug is required")
    .isString()
    .withMessage("Blog ID or slug must be a string")
    .trim(),
  handleValidationErrors,
];

export const validateCreate = [
  body("title")
    .notEmpty()
    .withMessage("Blog title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim()
    .custom(async (value) => {
      const existingBlog = await Blog.findOne({ title: value });
      if (existingBlog) {
        throw new Error("Blog title must be unique");
      }
      return true;
    }),

  body("description")
    .notEmpty()
    .withMessage("Blog description is required")
    .isString()
    .withMessage("Description must be a string")
    .trim(),

  body("summary")
    .optional()
    .isString()
    .withMessage("Summary must be a string")
    .isLength({ max: 300 })
    .withMessage("Summary cannot exceed 300 characters")
    .trim(),

  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a string")
    .trim(),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array of strings"),

  body("tags.*")
    .optional()
    .isString()
    .withMessage("Each tag must be a string")
    .trim(),

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 100 })
    .withMessage("Slug cannot exceed 100 characters")
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug must contain only lowercase letters, numbers, and hyphens")
    .custom(async (value) => {
      const existingBlog = await Blog.findOne({ slug: value });
      if (existingBlog) {
        throw new Error("Blog slug must be unique");
      }
      return true;
    }),

  handleValidationErrors,
];

export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Blog ID or slug is required")
    .isString()
    .withMessage("Blog ID or slug must be a string")
    .trim(),

  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim()
    .custom(async (value, { req }) => {
      const queryObj = { title: value };
      const blog = await Blog.findOne(queryObj);
      if (blog && blog._id.toString() !== req.params.id && blog.slug !== req.params.id) {
        throw new Error("Blog title must be unique");
      }
      return true;
    }),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim(),

  body("summary")
    .optional()
    .isString()
    .withMessage("Summary must be a string")
    .isLength({ max: 300 })
    .withMessage("Summary cannot exceed 300 characters")
    .trim(),

  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a string")
    .trim(),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array of strings"),

  body("tags.*")
    .optional()
    .isString()
    .withMessage("Each tag must be a string")
    .trim(),

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 100 })
    .withMessage("Slug cannot exceed 100 characters")
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug must contain only lowercase letters, numbers, and hyphens")
    .custom(async (value, { req }) => {
      const blog = await Blog.findOne({ slug: value });
      if (blog && blog._id.toString() !== req.params.id && blog.slug !== req.params.id) {
        throw new Error("Blog slug must be unique");
      }
      return true;
    }),

  handleValidationErrors,
];

export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Blog ID or slug is required")
    .isString()
    .withMessage("Blog ID or slug must be a string")
    .trim(),
  handleValidationErrors,
];
