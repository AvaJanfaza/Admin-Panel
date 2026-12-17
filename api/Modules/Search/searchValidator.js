import { query, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";

import { handleValidationErrors } from "../../Utils/handleValidationError.js";


export const validateSearch = [
  // --- 'q' is required and must be at least 1 character ---
  query("q")
    .notEmpty()
    .withMessage("Search term 'q' is required")
    .isString()
    .withMessage("Search term must be a string")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Search term must be at least 1 character long"),

  // --- Pagination ---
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

  // --- Sorting (fields common to all three models or at least present in one) ---
  query("sort")
    .optional()
    .isString()
    .withMessage("Sort parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = [
        "title",          // all three
        "slug",           // Brand and Product (Category might have slug)
        "createdAt",      // all
        "updatedAt",      // all
        "isPublished",    // all
        "minPrice",       // Product only – safe to allow (ApiFeatures will ignore for others)
        "maxPrice",       // Product only
        "ratingAvg",      // Product only
        "boughtCount",    // Product only
        "price",          // not in any, but kept for safety? Better not.
      ];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid sort field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  // --- Field selection (common/safe fields across all models) ---
  query("fields")
    .optional()
    .isString()
    .withMessage("Fields parameter must be a string")
    .custom((value) => {
      const fields = value.split(",");
      const allowed = [
        "title",
        "slug",
        "description",     // Product only, Category might have, Brand doesn't
        "image",           // Brand and Category
               // Product
        "images",          // sometimes used; keep as alias
        "minPrice",
        "maxPrice",
        "ratingAvg",
        "ratingCount",
        "boughtCount",
        "isPublished",
        "createdAt",
        "updatedAt",
        "brandId",         // Product only
        "categoryIds",     // Product only
        "supCategoryId",   // Category only
        // Add any other safe fields that appear in at least one model
      ];
      for (const field of fields) {
        const clean = field.replace(/^-/, "");
        if (!allowed.includes(clean)) {
          throw new Error(`Invalid field: ${clean}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  // --- Populate (valid paths for the models) ---
  query("populate")
    .optional()
    .isString()
    .withMessage("Populate parameter must be a string")
    .custom((value) => {
      const paths = value.split(",");
      const allowed = [
        "supCategoryId",            // Category
        "brandId",                  // Product
        "categoryIds",              // Product
        "defaultProductVariantId",  // Product
        "productVariantIds",        // Product
        "variantIds",               // Product
        // Brand has no populate paths
      ];
      for (const path of paths) {
        if (!allowed.includes(path)) {
          throw new Error(`Invalid populate path: ${path}. Allowed: ${allowed.join(", ")}`);
        }
      }
      return true;
    }),

  handleValidationErrors,
];