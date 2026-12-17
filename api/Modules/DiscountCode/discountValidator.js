import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import DiscountCode from "./discountMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// ---- Custom validators ----
const doesDiscountExist = async (id) => {
  const doc = await DiscountCode.findById(id);
  if (!doc) throw new Error("Discount code not found");
  return true;
};

const isCodeUnique = async (code, excludeId = null) => {
  const query = { code: code.toUpperCase().trim() };
  if (excludeId) query._id = { $ne: excludeId };
  const existing = await DiscountCode.findOne(query);
  if (existing) throw new Error("Discount code must be unique");
  return true;
};

const validateDateRange = (startDate, endDate) => {
  if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
    throw new Error("End date must be after start date");
  }
  return true;
};

// ---- GET all (validateGetAll) ----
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
      const allowed = ["code", "type", "value", "minPrice", "maxPrice", "startDate", "endDate", "freeShipping", "maxUsage", "isPublished", "createdAt", "updatedAt"];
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
      const allowed = ["code", "type", "value", "minPrice", "maxPrice", "startDate", "endDate", "freeShipping", "maxUsage", "isPublished", "createdAt", "updatedAt"];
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
      const allowed = ["userIdUsed"]; // Only populate userIdUsed if needed
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// ---- GET one (validateGetOne) ----
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Discount code ID is required")
    .isMongoId()
    .withMessage("Invalid discount code ID format")
    .custom(doesDiscountExist),
  handleValidationErrors,
];

// ---- CREATE (validateCreate) ----
export const validateCreate = [
  body("code")
    .notEmpty()
    .withMessage("Discount code is required")
    .isString()
    .withMessage("Code must be a string")
    .trim()
    .toUpperCase()
    .custom(isCodeUnique),

  body("type")
    .notEmpty()
    .withMessage("Discount type is required")
    .isIn(["percentage", "fixed"])
    .withMessage("Type must be either 'percentage' or 'fixed'"),

  body("value")
    .notEmpty()
    .withMessage("Discount value is required")
    .isFloat({ min: 0 })
    .withMessage("Value must be a number ≥ 0")
    .toFloat(),

  body("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be a number ≥ 0")
    .toFloat(),

  body("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be a number ≥ 0")
    .toFloat(),

  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO date")
    .toDate(),

  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO date")
    .toDate()
    .custom((endDate, { req }) => {
      const startDate = req.body.startDate;
      if (startDate && endDate) {
        return validateDateRange(startDate, endDate);
      }
      return true;
    }),

  body("freeShipping")
    .optional()
    .isBoolean()
    .withMessage("freeShipping must be a boolean")
    .toBoolean(),

  body("maxUsage")
    .optional()
    .isInt({ min: 0 })
    .withMessage("maxUsage must be a non-negative integer")
    .toInt(),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  // Block auto-managed field
  body("userIdUsed")
    .custom((value) => {
      if (value !== undefined) throw new Error("userIdUsed is auto-managed and cannot be set manually");
      return true;
    }),

  handleValidationErrors,
];

// ---- UPDATE (validateUpdate) ----
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Discount code ID is required")
    .isMongoId()
    .withMessage("Invalid discount code ID format")
    .custom(doesDiscountExist),

  body("code")
    .optional()
    .isString()
    .withMessage("Code must be a string")
    .trim()
    .toUpperCase()
    .custom(async (code, { req }) => {
      if (code) {
        await isCodeUnique(code, req.params.id);
      }
      return true;
    }),

  body("type")
    .optional()
    .isIn(["percentage", "fixed"])
    .withMessage("Type must be either 'percentage' or 'fixed'"),

  body("value")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Value must be a number ≥ 0")
    .toFloat(),

  body("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be a number ≥ 0")
    .toFloat(),

  body("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be a number ≥ 0")
    .toFloat(),

  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO date")
    .toDate(),

  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO date")
    .toDate()
    .custom((endDate, { req }) => {
      const startDate = req.body.startDate;
      if (startDate && endDate) {
        return validateDateRange(startDate, endDate);
      }
      return true;
    }),

  body("freeShipping")
    .optional()
    .isBoolean()
    .withMessage("freeShipping must be a boolean")
    .toBoolean(),

  body("maxUsage")
    .optional()
    .isInt({ min: 0 })
    .withMessage("maxUsage must be a non-negative integer")
    .toInt(),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean")
    .toBoolean(),

  // Block auto-managed field
  body("userIdUsed")
    .custom((value) => {
      if (value !== undefined) throw new Error("userIdUsed is auto-managed and cannot be set manually");
      return true;
    }),

  handleValidationErrors,
];

// ---- DELETE (validateRemove) ----
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Discount code ID is required")
    .isMongoId()
    .withMessage("Invalid discount code ID format")
    .custom(doesDiscountExist),
  handleValidationErrors,
];

// ---- CHECK CODE (validateCheckCode) ----
export const validateCheckCode = [
  body("code")
    .notEmpty()
    .withMessage("Discount code is required")
    .isString()
    .withMessage("Code must be a string")
    .trim()
    .toUpperCase()
    .custom(async (code) => {
      const discount = await DiscountCode.findOne({ code });
      if (!discount) throw new Error("Invalid discount code");
      return true;
    }),

  handleValidationErrors,
];