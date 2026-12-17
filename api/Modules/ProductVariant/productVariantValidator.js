import { body, param, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import ProductVariant from "./productVariantMd.js";

import { handleValidationErrors } from "../../Utils/handleValidationError.js";

// ----------------------------------------------
// 3. Validator for GET all product variants (query string)
//    -> directly compatible with ApiFeatures
// ----------------------------------------------
export const validateGetAll = [
  // --- optional 'q' for search (if you add search capability later) ---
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
        "quantity",
        "price",
        "discountPercent",
        "finalPrice",
        "boughtCount",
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
        "quantity",
        "price",
        "discountPercent",
        "finalPrice",
        "boughtCount",
        "createdAt",
        "updatedAt",
        "productId",
        "variantId",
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
      const allowed = ["productId", "variantId"];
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
// 4. Validator for GET one product variant (params)
// ----------------------------------------------
export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("Product variant ID is required")
    .isMongoId()
    .withMessage("Invalid product variant ID format"),
  handleValidationErrors,
];

// ----------------------------------------------
// 5. Validator for CREATE product variant (body)
//    Allowed: quantity, productId, variantId, price, discountPercent (optional)
//    Blocked: finalPrice, boughtCount (auto)
// ----------------------------------------------
export const validateCreate = [
  body("quantity")
    .notEmpty()
    .withMessage("Quantity is required")
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer")
    .toInt(),

  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format"),

  body("variantId")
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid variant ID format"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 0 })
    .withMessage("Price must be a number ≥ 0")
    .toFloat(),

  body("discountPercent")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Discount percent must be between 0 and 100")
    .toFloat(),

  // --- Uniqueness check: same product + variant cannot exist ---
  body("productId")
    .isMongoId()
    .withMessage("Invalid Product ID format")
    .custom(async (productId, { req }) => {
      const { variantId } = req.body;
      if (productId && variantId) {
        const existing = await ProductVariant.findOne({ productId, variantId });
        if (existing) {
          throw new Error("A variant with this product and variant combination already exists");
        }
      }
      return true;
    }),

  // --- Prevent auto fields ---
  body("finalPrice").custom((value) => {
    if (value !== undefined)
      throw new Error(
        "finalPrice is auto-calculated and cannot be set manually",
      );
    return true;
  }),
  body("boughtCount").custom((value) => {
    if (value !== undefined)
      throw new Error("boughtCount is auto-managed and cannot be set manually");
    return true;
  }),

  handleValidationErrors,
];

// ----------------------------------------------
// 6. Validator for UPDATE product variant (params + body)
//    Allowed: quantity, price, discountPercent
//    Blocked: productId, variantId, finalPrice, boughtCount
// ----------------------------------------------
export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("Product variant ID is required")
    .isMongoId()
    .withMessage("Invalid product variant ID format"),

  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer")
    .toInt(),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a number ≥ 0")
    .toFloat(),

  body("discountPercent")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Discount percent must be between 0 and 100")
    .toFloat(),

  // --- Prevent changing productId or variantId ---
  body("productId").custom((value) => {
    if (value !== undefined) throw new Error("Product ID cannot be changed");
    return true;
  }),
  body("variantId").custom((value) => {
    if (value !== undefined) throw new Error("Variant ID cannot be changed");
    return true;
  }),

  // --- Prevent auto fields ---
  body("finalPrice").custom((value) => {
    if (value !== undefined)
      throw new Error(
        "finalPrice is auto-calculated and cannot be set manually",
      );
    return true;
  }),
  body("boughtCount").custom((value) => {
    if (value !== undefined)
      throw new Error("boughtCount is auto-managed and cannot be set manually");
    return true;
  }),

  // --- Uniqueness check (if somehow productId or variantId were allowed, but we blocked them; still safe) ---
  // Not needed because we block changes, but keep as safeguard
  body("productId")
    .optional()
    .isMongoId()
    .withMessage("Invalid Product ID format"),

  handleValidationErrors,
];

// ----------------------------------------------
// 7. Validator for DELETE product variant (params)
// ----------------------------------------------
export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("Product variant ID is required")
    .isMongoId()
    .withMessage("Invalid product variant ID format")
   ,
  handleValidationErrors,
];
