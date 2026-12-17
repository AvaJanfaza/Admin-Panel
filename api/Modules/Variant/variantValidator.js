import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Variant from "./variantMd.js";
import Product from "../Product/productMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";
// ----------------------------------------------
// 3. Validator for GET all variants (query string)
//    -> directly compatible with ApiFeatures
// ----------------------------------------------
export const validateGetAll = [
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
      const allowed = ["type", "value", "createdAt", "updatedAt"];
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
      const allowed = ["type", "value", "createdAt", "updatedAt"];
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
      const allowed = []; // Variant has no references, so no populate paths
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
// 4. Validator for GET one variant (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid variant ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE variant (body)
// ----------------------------------------------
export const validateCreate = [
  body("type")
    .notEmpty()
    .withMessage("Variant type is required")
    .isString()
    .withMessage("Type must be a string")
    .isIn(["color", "size"])
    .withMessage("Type must be either 'color' or 'size'")
    .trim(),

  body("value")
    .notEmpty()
    .withMessage("Variant value is required")
    .isString()
    .withMessage("Value must be a string")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Value must be between 1 and 50 characters"),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE variant (params + body)
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid variant ID format"),
  body("type")
    .optional()
    .isString()
    .withMessage("Type must be a string")
    .isIn(["color", "size"])
    .withMessage("Type must be either 'color' or 'size'")
    .trim(),

  body("value")
    .optional()
    .isString()
    .withMessage("Value must be a string")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Value must be between 1 and 50 characters"),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for DELETE variant (params + business check)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid variant ID format"),
  handleValidationErrors,
];
