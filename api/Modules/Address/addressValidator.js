import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Address from "./addressMd.js";
import User from "../User/userMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// ----------------------------------------------
// 3. Validator for GET all addresses (query string)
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
        "city",
        "province",
        "createdAt",
        "updatedAt",
        "isDefault",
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
        "description",
        "city",
        "postalCode",
        "receiverFullName",
        "province",
        "receiverPhoneNumber",
        "plateNumber",
        "lat",
        "lng",
        "floor",
        "unitNumber",
        "isDefault",
        "createdAt",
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
      const allowed = ["userId"]; // Allow populating user info
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(
            `Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`,
          );
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// ----------------------------------------------
// 4. Validator for GET one address (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE address (body)
// ----------------------------------------------
export const validateCreate = [
  body("title")
    .notEmpty()
    .withMessage("Address title is required")
    .isString()
    .withMessage("Title must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),

  body("description")
    .notEmpty()
    .withMessage("Address description is required")
    .isString()
    .withMessage("Description must be a string")
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("city")
    .notEmpty()
    .withMessage("City is required")
    .isString()
    .withMessage("City must be a string")
    .trim(),

  body("postalCode")
    .notEmpty()
    .withMessage("Postal code is required")
    .isString()
    .withMessage("Postal code must be a string")
    .matches(/\b(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}\b/)
    .withMessage("Please provide a valid postal code")
    .trim(),

  body("receiverFullName")
    .notEmpty()
    .withMessage("Receiver full name is required")
    .isString()
    .withMessage("Receiver full name must be a string")
    .trim(),

  body("province")
    .notEmpty()
    .withMessage("Province is required")
    .isString()
    .withMessage("Province must be a string")
    .trim(),

  body("receiverPhoneNumber")
    .notEmpty()
    .withMessage("Receiver phone number is required")
    .isString()
    .withMessage("Receiver phone number must be a string")
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
    .withMessage("Please provide a valid phone number")
    .trim(),

  body("plateNumber")
    .notEmpty()
    .withMessage("Plate number is required")
    .isString()
    .withMessage("Plate number must be a string")
    .trim(),

  body("lat")
    .notEmpty()
    .withMessage("Latitude is required")
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be a number between -90 and 90")
    .toFloat(),

  body("lng")
    .notEmpty()
    .withMessage("Longitude is required")
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be a number between -180 and 180")
    .toFloat(),

  body("floor")
    .optional()
    .isString()
    .withMessage("Floor must be a string")
    .trim(),

  body("unitNumber")
    .optional()
    .isString()
    .withMessage("Unit number must be a string")
    .trim(),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be a boolean")
    .toBoolean(),

  // Prevent client from setting userId
  body("userId").custom((value, { req }) => {
    if (value !== undefined) {
      throw new Error("userId cannot be set manually");
    }
    return true;
  }),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE address (params + body)
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),

  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("city")
    .optional()
    .isString()
    .withMessage("City must be a string")
    .trim(),

  body("postalCode")
    .optional()
    .isString()
    .withMessage("Postal code must be a string")
    .matches(/\b(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}\b/)
    .withMessage("Please provide a valid postal code")
    .trim(),

  body("receiverFullName")
    .optional()
    .isString()
    .withMessage("Receiver full name must be a string")
    .trim(),

  body("province")
    .optional()
    .isString()
    .withMessage("Province must be a string")
    .trim(),

  body("receiverPhoneNumber")
    .optional()
    .isString()
    .withMessage("Receiver phone number must be a string")
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
    .withMessage("Please provide a valid phone number")
    .trim(),

  body("plateNumber")
    .optional()
    .isString()
    .withMessage("Plate number must be a string")
    .trim(),

  body("lat")
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be a number between -90 and 90")
    .toFloat(),

  body("lng")
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be a number between -180 and 180")
    .toFloat(),

  body("floor")
    .optional()
    .isString()
    .withMessage("Floor must be a string")
    .trim(),

  body("unitNumber")
    .optional()
    .isString()
    .withMessage("Unit number must be a string")
    .trim(),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be a boolean")
    .toBoolean(),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for DELETE address (params + ownership)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),
  handleValidationErrors,
];
