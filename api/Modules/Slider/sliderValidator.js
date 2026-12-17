import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Slider from "./sliderMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// ----------------------------------------------
// 3. Validator for GET all sliders (query string)
//    -> directly compatible with ApiFeatures
// ----------------------------------------------
export const validateGetAll = [
  // Search (used by ApiFeatures .search())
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
        "href",
        "path",
        "isPublished",
        "createdAt",
        "updatedAt",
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
        "image",
        "title",
        "href",
        "path",
        "isPublished",
        "createdAt",
        "updatedAt",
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
      const allowed = []; // Slider has no references, so no populate paths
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
// 4. Validator for GET one slider (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Slider ID is required")
    .isMongoId()
    .withMessage("Invalid slider ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE slider (body)
// ----------------------------------------------
export const validateCreate = [
  body("image")
    .notEmpty()
    .withMessage("Slider image is required")
    .isString()
    .withMessage("Image must be a string")
    .trim(),

  body("title")
    .notEmpty()
    .withMessage("Slider title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim(),

  body("href")
    .notEmpty()
    .withMessage("Slider href is required")
    .isString()
    .withMessage("Href must be a string")
    .matches(
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()!@:%_\+.~#?&\/\/=]*)/,
    )
    .withMessage("Please provide a valid URL")
    .trim(),

  body("path")
    .notEmpty()
    .withMessage("Slider path is required")
    .isString()
    .withMessage("Path must be a string")
    .trim()
    .default("/"), // default value will be set by schema if not provided

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE slider (params + body)
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Slider ID is required")
    .isMongoId()
    .withMessage("Invalid slider ID format"),
  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a string")
    .trim(),

  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters")
    .trim(),

  body("href")
    .optional()
    .isString()
    .withMessage("Href must be a string")
    .matches(
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()!@:%_\+.~#?&\/\/=]*)/,
    )
    .withMessage("Please provide a valid URL")
    .trim(),

  body("path")
    .optional()
    .isString()
    .withMessage("Path must be a string")
    .trim(),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for DELETE slider (params)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Slider ID is required")
    .isMongoId()
    .withMessage("Invalid slider ID format"),
  handleValidationErrors,
];
