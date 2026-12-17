import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import Order from "./orderMd.js";
import Address from "../Address/addressMd.js";
import DiscountCode from "../DiscountCode/discountMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";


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
      const allowed = [
        "totalPrice",
        "finalPrice",
        "finalPriceAfterDiscount",
        "status",
        "orderDeliveryStatus",
        "freeShipping",
        "createdAt",
        "updatedAt",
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
        "items",
        "totalPrice",
        "finalPrice",
        "finalPriceAfterDiscount",
        "status",
        "paymentPrice",
        "orderDeliveryStatus",
        "freeShipping",
        "address",
        "refId",
        "createdAt",
        "updatedAt",
        "userId",
        "discountCodeId",
        "authority",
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
      const allowed = ["userId", "discountCodeId"];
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
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format")
    ,
  handleValidationErrors,
];

// ---- UPDATE (validateUpdate) ----
// Allowed fields: status, orderDeliveryStatus, refId (and maybe paymentPrice? but that's auto)
// Block all others (especially userId, authority, items, totals)
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format")
   ,

  body("status")
    .optional()
    .isIn(["pending", "failed", "success", "stockIssue"])
    .withMessage("Status must be one of: pending, failed, success, stockIssue"),

  body("orderDeliveryStatus")
    .optional()
    .isIn(["processing", "pending", "shipped", "delivered", "cancel"])
    .withMessage("Order delivery status must be one of: processing, pending, shipped, delivered, cancel"),

  body("refId")
    .optional()
    .isString()
    .withMessage("refId must be a string")
    .trim(),

  body("paymentPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("paymentPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("totalPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("totalPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("finalPrice")
    .custom((value) => {
      if (value !== undefined) throw new Error("finalPrice is auto-calculated and cannot be set manually");
      return true;
    }),
  body("finalPriceAfterDiscount")
    .custom((value) => {
      if (value !== undefined) throw new Error("finalPriceAfterDiscount is auto-calculated and cannot be set manually");
      return true;
    }),
  body("freeShipping")
    .custom((value) => {
      if (value !== undefined) throw new Error("freeShipping is auto-calculated and cannot be set manually");
      return true;
    }),
  body("items")
    .custom((value) => {
      if (value !== undefined) throw new Error("items cannot be updated directly");
      return true;
    }),
  body("userId")
    .custom((value) => {
      if (value !== undefined) throw new Error("userId cannot be changed");
      return true;
    }),
  body("authority")
    .custom((value) => {
      if (value !== undefined) throw new Error("authority cannot be changed");
      return true;
    }),
  body("discountCodeId")
    .custom((value) => {
      if (value !== undefined) throw new Error("discountCodeId cannot be changed after order creation");
      return true;
    }),
  body("address")
    .custom((value) => {
      if (value !== undefined) throw new Error("address cannot be changed after order creation");
      return true;
    }),

  handleValidationErrors,
];

// ---- PAYMENT (validatePayment) ----
export const validatePayment = [
  body("addressId")
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format")
   ,

  body("code")
    .optional()
    .isString()
    .withMessage("Code must be a string")
    .trim()
    .toUpperCase()
   ,

  // Block other fields
  body("items")
    .custom((value) => {
      if (value !== undefined) throw new Error("Items are taken from cart and cannot be set manually");
      return true;
    }),
  body("userId")
    .custom((value) => {
      if (value !== undefined) throw new Error("userId is taken from authenticated user");
      return true;
    }),

  handleValidationErrors,
];

// ---- VERIFY (validateVerify) ----
export const validateVerify = [
  body("authority")
    .notEmpty()
    .withMessage("Authority is required")
    .isString()
    .withMessage("Authority must be a string")
    .trim()
    .custom(async (authority) => {
      const order = await Order.findOne({ authority });
      if (!order) throw new Error("Order with this authority not found");
      return true;
    }),

  handleValidationErrors,
];