import { body, query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import ProductVariant from "../ProductVariant/productVariantMd.js";
import Cart from "./cartMd.js";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";



// ---- GET /cart (getOne) ----
// No body/params, only userId from token; but we can still handleValidationErrors query params if needed.
// For simplicity, we'll not add query validators because getOne doesn't use them.
export const validateGetOne = [
  // No validations needed; userId is from token.
  handleValidationErrors,
];

// ---- DELETE /cart/clear (clearCart) ----
export const validateClearCart = [
  // No body/params; just authenticate.
  handleValidationErrors,
];

// ---- POST /cart/add (addItems) ----
export const validateAddItems = [
  body("productVariantId")
    .notEmpty()
    .withMessage("Product variant ID is required")
    .isMongoId()
    .withMessage("Invalid product variant ID format")
,
  // Prevent sending other fields
  body("productId").custom((value) => {
    if (value !== undefined) throw new Error("productId is auto-filled and cannot be set manually");
    return true;
  }),
  body("brandId").custom((value) => {
    if (value !== undefined) throw new Error("brandId is auto-filled and cannot be set manually");
    return true;
  }),
  body("categoryIds").custom((value) => {
    if (value !== undefined) throw new Error("categoryIds are auto-filled and cannot be set manually");
    return true;
  }),
  body("cartQuantity").custom((value) => {
    if (value !== undefined) throw new Error("cartQuantity is auto-managed and cannot be set manually");
    return true;
  }),

  handleValidationErrors,
];

// ---- POST /cart/remove (removeItem) ----
export const validateRemoveItem = [
  body("productVariantId")
    .notEmpty()
    .withMessage("Product variant ID is required")
    .isMongoId()
    .withMessage("Invalid product variant ID format")
    .custom(async (id) => {
      const variant = await ProductVariant.findById(id);
      if (!variant) throw new Error("Product variant not found");
      return true;
    }),

  handleValidationErrors,
];