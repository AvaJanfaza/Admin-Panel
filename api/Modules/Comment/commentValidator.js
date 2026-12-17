import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Comment from "./commentMd.js";
import User from "../User/userMd.js";
import Product from "../Product/productMd.js";

import { handleValidationErrors } from "../../Utils/handleValidationError.js";



// ----------------------------------------------
// 3. Validator for GET all comments (admin/superAdmin)
//    -> supports ApiFeatures query params
// ----------------------------------------------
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
      const allowed = ["createdAt", "updatedAt", "rate", "isPublished", "isBought"];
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
        "rate",
        "isPublished",
        "isBought",
        "isReply",
        "createdAt",
        "userId",
        "productId",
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
      const allowed = ["userId", "productId", "replyIds"];
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 4. Validator for GET product comments (public)
//    -> includes isPublished filter + ApiFeatures
// ----------------------------------------------
export const validateGetAllCommentsProduct = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
,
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
      const allowed = ["createdAt", "updatedAt", "rate"];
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
      const allowed = ["content", "rate", "createdAt", "userId", "replyIds"];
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

// ----------------------------------------------
// 5. Validator for CREATE comment (user)
// ----------------------------------------------
export const validateCreate = [
  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
    .custom(async (id) => {
      const pr = await Product.findById(id);
      if (!pr) throw new Error("Product not found");
      return true;
    })
,
  body("content")
    .notEmpty()
    .withMessage("Comment content is required")
    .isString()
    .withMessage("Content must be a string")
    .isLength({ min: 3, max: 2000 })
    .withMessage("Content must be between 3 and 2000 characters")
    .trim(),

  body("rate")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5")
    .toInt()
   ,

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for REPLY to comment (admin or user)
// ----------------------------------------------
export const validateReply = [
  param("id")
    .notEmpty()
    .withMessage("Parent comment ID is required")
    .isMongoId()
    .withMessage("Invalid parent comment ID format")
    .custom(async (id) => {
      const parent = await Comment.findById(id);
      if (!parent) throw new Error("Parent comment not found");
      return true;
    })
,
  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
    .custom(async (id) => {
      const pr = await Product.findById(id);
      if (!pr) throw new Error("Product not found");
      return true;
    })
,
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

// ----------------------------------------------
// 7. Validator for TOGGLE PUBLISH comment (admin)
//    (reusable for both comment and reply publish toggles)
// ----------------------------------------------
export const validateTogglePublish = [
  param("id")
    .notEmpty()
    .withMessage("Comment ID is required")
    .isMongoId()
    .withMessage("Invalid comment ID format")
,
  handleValidationErrors,
];

// ----------------------------------------------
// 8. Validator for DELETE comment (admin)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Comment ID is required")
    .isMongoId()
    .withMessage("Invalid comment ID format")
,
  handleValidationErrors,
];