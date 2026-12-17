import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import User from "./userMd.js";
import bcrypt from "bcryptjs";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

const validatePasswordStrength = (password) => {
  const passRegex = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$/;
  if (!passRegex.test(password)) {
    throw new Error(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and be at least 8 characters long",
    );
  }
  return true;
};

// ----------------------------------------------
// 3. Validator for GET all users (query string)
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
        "phoneNumber",
        "fullName",
        "role",
        "isActive",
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
        "phoneNumber",
        "fullName",
        "role",
        "isActive",
        "birthDate",
        "createdAt",
        "updatedAt",
        "addressIds",
        "favoriteProductIds",
        "boughtProductIds",
        "ratedProductIds",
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
      const allowed = [
        "cartId",
        "addressIds",
        "favoriteProductIds",
        "boughtProductIds",
        "ratedProductIds",
      ];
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
// 4. Validator for GET one user (params)
//    (admins can get any user, regular users only themselves - handled in controller)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid user ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for changePassword (body)
// ----------------------------------------------
export const validateChangePassword = [
  body("oldPassword")
    .optional()
    .isString()
    .withMessage("Password must be a string"),

  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isString()
    .withMessage("Password must be a string")
    .custom(validatePasswordStrength),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for update user (params + body)
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid user ID format")
   ,

  body("fullName")
    .optional()
    .isString()
    .withMessage("Full name must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Full name cannot exceed 100 characters"),

  body("birthDate")
    .optional()
    .isISO8601()
    .withMessage("Birth date must be a valid date (YYYY-MM-DD)")
    .toDate(),

  body("role")
    .optional()
    .isIn(["user", "admin", "superAdmin"])
    .withMessage("Role must be one of: user, admin, superAdmin")
    .custom((value, { req }) => {
      // Only superAdmin can change role
      if (value && req.role !== "superAdmin") {
        throw new Error("Only superAdmin can change user role");
      }
      return true;
    }),

  // Prevent updating sensitive fields directly
  body("phoneNumber").custom((value) => {
    if (value !== undefined)
      throw new Error(
        "Phone number cannot be changed via this endpoint. Use changePhoneNumber instead.",
      );
    return true;
  }),
  body("password").custom((value) => {
    if (value !== undefined)
      throw new Error(
        "Password cannot be updated via this endpoint. Use changePassword instead.",
      );
    return true;
  }),
  body("cartId").custom((value) => {
    if (value !== undefined)
      throw new Error("Cart ID cannot be manually updated");
    return true;
  }),
  body("addressIds").custom((value) => {
    if (value !== undefined)
      throw new Error("Addresses cannot be directly updated");
    return true;
  }),
  body("favoriteProductIds").custom((value) => {
    if (value !== undefined)
      throw new Error("Favorites cannot be directly updated");
    return true;
  }),
  body("boughtProductIds").custom((value) => {
    if (value !== undefined)
      throw new Error("Bought products cannot be directly updated");
    return true;
  }),
  body("ratedProductIds").custom((value) => {
    if (value !== undefined)
      throw new Error("Rated products cannot be directly updated");
    return true;
  }),
  body("isActive").custom((value) => {
    if (value !== undefined)
      throw new Error("Use activeSession endpoint to toggle active status");
    return true;
  }),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for changePhoneNumber (body)
// ----------------------------------------------
export const validateChangePhoneNumber = [
  body("newPhoneNumber")
    .notEmpty()
    .withMessage("New phone number is required")
    .isString()
    .withMessage("Phone number must be a string")
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
    .withMessage("Please provide a valid phone number")
    .trim()
  ,

  body("code")
    .notEmpty()
    .withMessage("Verification code is required")
    .isString()
    .withMessage("Code must be a string")
    .isLength({ min: 4, max: 6 })
    .withMessage("Code must be 4-6 digits")
    .isNumeric()
    .withMessage("Code must contain only numbers"),

  handleValidationErrors,
];

// ----------------------------------------------
// 8. Validator for activeSession (toggle isActive)
// ----------------------------------------------
export const validateActiveSession = [
  param("id")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid user ID format"),
  handleValidationErrors,
];
