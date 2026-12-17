import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";

import { handleValidationErrors } from "../../Utils/handleValidationError.js";
// ----------------------------------------------
// 2. Custom database validators
// ----------------------------------------------

// ----------------------------------------------
// 3. Validator for GET all brands (query string)
//    -> directly compatible with ApiFeatures
// ----------------------------------------------
export const validateGetAll = [
  query("q")
  .optional()
  .isString()
  .withMessage("Search term must be a string")
  .trim()
  .isLength({ min: 1 })
  .withMessage("Search term must be at least 1 character if provided"),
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
      ];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(
            `Invalid sort field: ${clean}. Allowed: ${allowed.join(", ")}`,
          );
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
        "image",
        "isPublished",
        "slug",
        "createdAt",
        "updatedAt",
        "supCategoryId",
        "subCategoryIds",
      ];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(
            `Invalid field: ${clean}. Allowed: ${allowed.join(", ")}`,
          );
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
      const allowed = []; // add any relations, e.g. ["products"]
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(
            `Invalid populate path: ${path}. Allowed: ${allowed.join(", ") || "none"}`,
          );
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 4. Validator for GET one category (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Category ID is required")
    .isMongoId()
    .withMessage("Invalid category ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE category (body)
// ----------------------------------------------
export const validateCreate = [
  body("supCategoryId")
    .optional()
    ,
  body("subCategoryIds")
    .optional()
    .isArray()
    .withMessage("subCategoryIds must be an array of category IDs"),
  body("subCategoryIds.*")
    .optional()
    .isMongoId()
    .withMessage("Each subCategoryId must be a valid Mongo ID"),
  body("title")
    .notEmpty()
    .withMessage("Category title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 50 })
    .withMessage("Title cannot exceed 50 characters")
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

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 50 })
    .withMessage("Slug cannot exceed 50 characters")
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage(
      "Slug must contain only lowercase letters, numbers, and hyphens",
    ),
  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE category (params + body)
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Category ID is required")
    .isMongoId()
    .withMessage("Invalid category ID format"),
  body("supCategoryId")
    .optional()
   
    ,
  body("subCategoryIds")
    .optional()
    .isArray()
    .withMessage("subCategoryIds must be an array of category IDs"),
  body("subCategoryIds.*")
    .optional()
    .isMongoId()
    .withMessage("Each subCategoryId must be a valid Mongo ID"),
  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 50 })
    .withMessage("Title cannot exceed 50 characters")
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

  body("slug")
    .optional()
    .isString()
    .withMessage("Slug must be a string")
    .isLength({ max: 50 })
    .withMessage("Slug cannot exceed 50 characters")
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage(
      "Slug must contain only lowercase letters, numbers, and hyphens",
    ),
  handleValidationErrors,
];

export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Category ID is required")
    .isMongoId()
    .withMessage("Invalid category ID format"),
  handleValidationErrors,
];
