import { body, param, query } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// 1. Validator for GET all tickets (supports ApiFeatures query params)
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
      const allowed = ["createdAt", "updatedAt", "status", "priority", "department", "title"];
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
        "department",
        "priority",
        "status",
        "userId",
        "messages",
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
      const allowed = ["userId", "messages.senderId"];
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];

// 2. Validator for GET one ticket
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Ticket ID is required")
    .isMongoId()
    .withMessage("Invalid ticket ID format"),
  handleValidationErrors,
];

// 3. Validator for CREATE ticket
export const validateCreate = [
  body("title")
    .notEmpty()
    .withMessage("Ticket title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters")
    .trim(),

  body("description")
    .notEmpty()
    .withMessage("Ticket description/message is required")
    .isString()
    .withMessage("Description must be a string")
    .isLength({ min: 5, max: 5000 })
    .withMessage("Description must be between 5 and 5000 characters")
    .trim(),

  body("department")
    .optional()
    .isString()
    .withMessage("Department must be a string")
    .isIn(["support", "sales", "technical", "billing"])
    .withMessage("Department must be one of: support, sales, technical, billing"),

  body("priority")
    .optional()
    .isString()
    .withMessage("Priority must be a string")
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be one of: low, medium, high"),

  // Prevent client from overriding userId or status directly on creation
  body("userId").custom((value) => {
    if (value !== undefined) {
      throw new Error("userId cannot be set manually");
    }
    return true;
  }),

  body("status").custom((value) => {
    if (value !== undefined) {
      throw new Error("status cannot be set manually on creation");
    }
    return true;
  }),

  handleValidationErrors,
];

// 4. Validator for REPLY to ticket
export const validateReply = [
  param("id")
    .notEmpty()
    .withMessage("Ticket ID is required")
    .isMongoId()
    .withMessage("Invalid ticket ID format"),

  body("content")
    .notEmpty()
    .withMessage("Reply content is required")
    .isString()
    .withMessage("Content must be a string")
    .isLength({ min: 1, max: 5000 })
    .withMessage("Content must be between 1 and 5000 characters")
    .trim(),

  handleValidationErrors,
];

// 5. Validator for CHANGE STATUS of ticket
export const validateChangeStatus = [
  param("id")
    .notEmpty()
    .withMessage("Ticket ID is required")
    .isMongoId()
    .withMessage("Invalid ticket ID format"),

  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isString()
    .withMessage("Status must be a string")
    .isIn(["pending", "open", "answered", "closed"])
    .withMessage("Status must be one of: pending, open, answered, closed"),

  handleValidationErrors,
];

// 6. Validator for DELETE ticket
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Ticket ID is required")
    .isMongoId()
    .withMessage("Invalid ticket ID format"),
  handleValidationErrors,
];
