import { query } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

const validateDateRange = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date"),

  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("endDate must be a valid ISO 8601 date")
    .custom((value, { req }) => {
      if (req.query.startDate && new Date(value) < new Date(req.query.startDate)) {
        throw new Error("endDate must be the same or after startDate");
      }
      return true;
    }),
];

const validatePagination = [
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
];

export const validateDashboardSummary = [
  ...validateDateRange,
  handleValidationErrors,
];

export const validateSalesStatusSummary = [
  ...validateDateRange,
  handleValidationErrors,
];

export const validateRevenueTrend = [
  ...validateDateRange,
  handleValidationErrors,
];

export const validateUserMostBought = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateUserMostAmount = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateCategoryMostSell = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateTopProducts = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateTopCategories = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateLowStock = [
  query("threshold")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Threshold must be a non-negative integer")
    .toInt(),
  ...validatePagination,
  handleValidationErrors,
];

export const validateBrandPerformance = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateDiscountPerformance = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateAbandonedCarts = [
  query("hours")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Hours must be a positive integer")
    .toInt(),
  ...validatePagination,
  handleValidationErrors,
];

export const validateUserGrowth = [
  ...validateDateRange,
  query("period")
    .optional()
    .isIn(["daily", "weekly", "monthly"])
    .withMessage("Period must be one of: daily, weekly, monthly"),
  handleValidationErrors,
];

export const validateReviewsSummary = [
  ...validateDateRange,
  handleValidationErrors,
];

export const validateSalesByLocation = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

export const validateInventoryStatus = [
  query("threshold")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Threshold must be a non-negative integer")
    .toInt(),
  handleValidationErrors,
];

export const validateVariantPerformance = [
  ...validateDateRange,
  ...validatePagination,
  handleValidationErrors,
];

