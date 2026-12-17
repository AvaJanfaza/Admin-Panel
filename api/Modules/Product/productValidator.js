import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Product from "./productMd.js";
import Brand from "../Brand/brandMd.js";
import Category from "../Category/categoryMd.js";
import mongoose from "mongoose";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// ----------------------------------------------
// 3. Validator for GET all products (query string)
//    -> directly compatible with ApiFeatures
// ----------------------------------------------
export const validateGetAll = [
  // --- optional 'q' for search ---
  query("q")
    .optional()
    .isString()
    .withMessage("Search term must be a string")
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
      const allowed = [
        "title",
        "slug",
        "createdAt",
        "updatedAt",
        "isPublished",
        "minPrice",
        "maxPrice",
        "ratingAvg",
        "ratingCount",
        "boughtCount",
        "maxDiscountPercent",
      ];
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
        "slug",
        "description",
        "inDetailReview",
        "images",
        "videos",
        "information",
        "tags",
        "minPrice",
        "maxPrice",
        "ratingAvg",
        "ratingCount",
        "boughtCount",
        "maxDiscountPercent",
        "isPublished",
        "inStock",
        "createdAt",
        "updatedAt",
        "brandId",
        "categoryIds",
        "defaultProductVariantId",
        "productVariantIds",
        "variantIds",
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
      const allowed = [
        "brandId",
        "categoryIds",
        "defaultProductVariantId",
        "productVariantIds",
        "variantIds",
      ];
      for (const path of paths) {
        // Allow nested populate with dot notation, e.g. "defaultProductVariantId.variantId"
        const basePath = path.split(".")[0];
        if (!allowed.includes(basePath)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 4. Validator for GET one product (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
,  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE product (body)
//    Only allowed fields: brandId, categoryIds, inDetailReview, title, description,
//    information, tags, images, videos, isPublished, slug
// ----------------------------------------------
export const validateCreate = [
  body("brandId")
    .notEmpty()
    .withMessage("Brand ID is required")
    .isMongoId()
    .withMessage("Invalid brand ID format")
,
  body("categoryIds")
    .notEmpty()
    .withMessage("Category IDs are required")
    .isArray({ min: 1 })
    .withMessage("Category IDs must be an array with at least one ID")
    ,

  body("inDetailReview")
    .optional()
    .isString()
    .withMessage("inDetailReview must be a string")
    .trim(),

  body("title")
    .notEmpty()
    .withMessage("Product title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim()
  ,

  body("description")
    .notEmpty()
    .withMessage("Product description is required")
    .isString()
    .withMessage("Description must be a string")
    .trim(),

  body("information")
    .optional()
    .isArray()
    .withMessage("Information must be an array")
    .custom((info) => {
      if (!Array.isArray(info)) return true;
      for (const item of info) {
        if (!item.key || !item.value) {
          throw new Error("Each information item must have 'key' and 'value'");
        }
        if (typeof item.key !== "string" || typeof item.value !== "string") {
          throw new Error("Information key and value must be strings");
        }
      }
      return true;
    }),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array")
    .custom((tags) => {
      if (!Array.isArray(tags)) return true;
      for (const tag of tags) {
        if (typeof tag !== "string") {
          throw new Error("Each tag must be a string");
        }
      }
      return true;
    }),

  body("images")
    .optional()
    .isArray()
    .withMessage("Images must be an array")
    .custom((images) => {
      if (!Array.isArray(images)) return true;
      for (const img of images) {
        if (typeof img !== "string") {
          throw new Error("Each image must be a string");
        }
      }
      return true;
    }),

  body("videos")
    .optional()
    .isArray()
    .withMessage("Videos must be an array")
    .custom((videos) => {
      if (!Array.isArray(videos)) return true;
      for (const vid of videos) {
        if (typeof vid !== "string") {
          throw new Error("Each video must be a string");
        }
      }
      return true;
    }),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 50 })
    .withMessage("Slug cannot exceed 50 characters")
    
  ,

  // --- Prevent sending fields that are auto-calculated ---
  body("minPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("minPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("maxPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("maxPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("maxDiscountPercent")
    .custom((value) => {
      if (value !== undefined) throw new Error("maxDiscountPercent is auto-calculated and cannot be set manually");
      return true;
    }),
  body("ratingCount")
    .custom((value) => {
      if (value !== undefined) throw new Error("ratingCount is auto-calculated and cannot be set manually");
      return true;
    }),
  body("ratingAvg")
    .custom((value) => {
      if (value !== undefined) throw new Error("ratingAvg is auto-calculated and cannot be set manually");
      return true;
    }),
  body("boughtCount")
    .custom((value) => {
      if (value !== undefined) throw new Error("boughtCount is auto-calculated and cannot be set manually");
      return true;
    }),
  body("inStock")
    .custom((value) => {
      if (value !== undefined) throw new Error("inStock is auto-calculated and cannot be set manually");
      return true;
    }),
  body("productVariantIds")
    .custom((value) => {
      if (value !== undefined) throw new Error("productVariantIds are auto-managed and cannot be set manually");
      return true;
    }),
  body("defaultProductVariantId")
    .custom((value) => {
      if (value !== undefined) throw new Error("defaultProductVariantId is auto-managed and cannot be set manually");
      return true;
    }),
  body("variantIds")
    .custom((value) => {
      if (value !== undefined) throw new Error("variantIds are auto-managed and cannot be set manually");
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE product (params + body)
//    Same allowed fields as create, but all optional
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
    ,

  body("brandId")
    .optional()
    .isMongoId()
    .withMessage("Invalid brand ID format")
   ,

  body("categoryIds")
    .optional()
    .isArray({ min: 1 })
    .withMessage("Category IDs must be an array with at least one ID")
    ,

  body("inDetailReview")
    .optional()
    .isString()
    .withMessage("inDetailReview must be a string")
    .trim(),

  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim()
    ,

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim(),

  body("information")
    .optional()
    .isArray()
    .withMessage("Information must be an array")
    .custom((info) => {
      if (!Array.isArray(info)) return true;
      for (const item of info) {
        if (!item.key || !item.value) {
          throw new Error("Each information item must have 'key' and 'value'");
        }
        if (typeof item.key !== "string" || typeof item.value !== "string") {
          throw new Error("Information key and value must be strings");
        }
      }
      return true;
    }),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array")
    .custom((tags) => {
      if (!Array.isArray(tags)) return true;
      for (const tag of tags) {
        if (typeof tag !== "string") {
          throw new Error("Each tag must be a string");
        }
      }
      return true;
    }),

  body("images")
    .optional()
    .isArray()
    .withMessage("Images must be an array")
    .custom((images) => {
      if (!Array.isArray(images)) return true;
      for (const img of images) {
        if (typeof img !== "string") {
          throw new Error("Each image must be a string");
        }
      }
      return true;
    }),

  body("videos")
    .optional()
    .isArray()
    .withMessage("Videos must be an array")
    .custom((videos) => {
      if (!Array.isArray(videos)) return true;
      for (const vid of videos) {
        if (typeof vid !== "string") {
          throw new Error("Each video must be a string");
        }
      }
      return true;
    }),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 50 })
    .withMessage("Slug cannot exceed 50 characters")
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug must contain only lowercase letters, numbers, and hyphens")
    ,

  // --- Prevent sending auto fields ---
  body("minPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("minPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("maxPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("maxPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("maxDiscountPercent")
    .custom((value) => {
      if (value !== undefined) throw new Error("maxDiscountPercent is auto-calculated and cannot be set manually");
      return true;
    }),
  body("ratingCount")
    .custom((value) => {
      if (value !== undefined) throw new Error("ratingCount is auto-calculated and cannot be set manually");
      return true;
    }),
  body("ratingAvg")
    .custom((value) => {
      if (value !== undefined) throw new Error("ratingAvg is auto-calculated and cannot be set manually");
      return true;
    }),
  body("boughtCount")
    .custom((value) => {
      if (value !== undefined) throw new Error("boughtCount is auto-calculated and cannot be set manually");
      return true;
    }),
  body("inStock")
    .custom((value) => {
      if (value !== undefined) throw new Error("inStock is auto-calculated and cannot be set manually");
      return true;
    }),
  body("productVariantIds")
    .custom((value) => {
      if (value !== undefined) throw new Error("productVariantIds are auto-managed and cannot be set manually");
      return true;
    }),
  body("defaultProductVariantId")
    .custom((value) => {
      if (value !== undefined) throw new Error("defaultProductVariantId is auto-managed and cannot be set manually");
      return true;
    }),
  body("variantIds")
    .custom((value) => {
      if (value !== undefined) throw new Error("variantIds are auto-managed and cannot be set manually");
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for DELETE product (params)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
   ,
  handleValidationErrors,
];

// ----------------------------------------------
// 8. Validator for toggleFavorite (body)
// ----------------------------------------------
export const validateToggleFavorite = [
  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format")
    ,
  handleValidationErrors,
];