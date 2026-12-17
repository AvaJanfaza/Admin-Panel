import { body, param, query } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

const validatePaginationQuery = [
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
        "path",
        "title",
        "priority",
        "changefreq",
        "isPublished",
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
    .withMessage("Fields parameter must be a string"),
  query("populate")
    .optional()
    .isString()
    .withMessage("Populate parameter must be a string"),
];

const validateSeoFields = [
  body("path")
    .notEmpty()
    .withMessage("SEO path is required")
    .isString()
    .withMessage("SEO path must be a string")
    .trim(),
  body("title")
    .notEmpty()
    .withMessage("SEO title is required")
    .isString()
    .withMessage("SEO title must be a string")
    .trim()
    .isLength({ max: 120 })
    .withMessage("SEO title must be less than 120 characters"),
  body("description")
    .optional()
    .isString()
    .withMessage("SEO description must be a string")
    .trim()
    .isLength({ max: 160 })
    .withMessage("SEO description must be less than 160 characters"),
  body("keywords")
    .optional()
    .isArray()
    .withMessage("SEO keywords must be an array of strings"),
  body("keywords.*")
    .optional()
    .isString()
    .withMessage("Each keyword must be a string")
    .trim(),
  body("canonicalUrl")
    .optional()
    .isURL()
    .withMessage("Canonical URL must be a valid URL"),
  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a string")
    .trim(),
  body("type")
    .optional()
    .isString()
    .withMessage("Type must be a string")
    .trim(),
  body("metaRobots")
    .optional()
    .isIn(["index,follow", "noindex,follow", "index,nofollow", "noindex,nofollow", "none", "noarchive"])
    .withMessage("metaRobots value is invalid"),
  body("priority")
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage("Priority must be a number between 0 and 1")
    .toFloat(),
  body("changefreq")
    .optional()
    .isIn(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"])
    .withMessage("Change frequency is invalid"),
  body("publishedAt")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("publishedAt must be a valid date"),
  body("lastReviewedAt")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("lastReviewedAt must be a valid date"),
  body("openGraph.title")
    .optional()
    .isString()
    .withMessage("Open Graph title must be a string")
    .trim(),
  body("openGraph.description")
    .optional()
    .isString()
    .withMessage("Open Graph description must be a string")
    .trim(),
  body("openGraph.image")
    .optional()
    .isString()
    .withMessage("Open Graph image must be a string")
    .trim(),
  body("openGraph.url")
    .optional()
    .isURL()
    .withMessage("Open Graph url must be a valid URL"),
  body("openGraph.siteName")
    .optional()
    .isString()
    .withMessage("Open Graph siteName must be a string")
    .trim(),
  body("openGraph.locale")
    .optional()
    .isString()
    .withMessage("Open Graph locale must be a string")
    .trim(),
  body("twitter.card")
    .optional()
    .isIn(["summary", "summary_large_image", "app", "player"])
    .withMessage("Twitter card value is invalid"),
  body("twitter.title")
    .optional()
    .isString()
    .withMessage("Twitter title must be a string")
    .trim(),
  body("twitter.description")
    .optional()
    .isString()
    .withMessage("Twitter description must be a string")
    .trim(),
  body("twitter.image")
    .optional()
    .isString()
    .withMessage("Twitter image must be a string")
    .trim(),
  body("twitter.site")
    .optional()
    .isString()
    .withMessage("Twitter site must be a string")
    .trim(),
  body("twitter.creator")
    .optional()
    .isString()
    .withMessage("Twitter creator must be a string")
    .trim(),
  body("alternateUrls")
    .optional()
    .isArray()
    .withMessage("Alternate URLs must be an array"),
  body("alternateUrls.*.lang")
    .optional()
    .isString()
    .withMessage("Alternate URL language must be a string")
    .trim(),
  body("alternateUrls.*.url")
    .optional()
    .isURL()
    .withMessage("Alternate URL must be a valid URL"),
  body("additionalMetaTags")
    .optional()
    .isArray()
    .withMessage("Additional meta tags must be an array"),
  body("additionalMetaTags.*.name")
    .optional()
    .isString()
    .withMessage("Meta tag name must be a string")
    .trim(),
  body("additionalMetaTags.*.content")
    .optional()
    .isString()
    .withMessage("Meta tag content must be a string")
    .trim(),
  body("structuredData")
    .optional()
    .isString()
    .withMessage("Structured data must be a string"),
  body("referenceType")
    .optional()
    .isIn(["Product", "Category", "Brand", "Custom"])
    .withMessage("Reference type is invalid"),
  body("referenceId")
    .optional()
    .isMongoId()
    .withMessage("Reference ID must be a valid Mongo ID"),
];

export const validateGetAll = [...validatePaginationQuery, handleValidationErrors];

export const validateGetOne = [
  param("id")
    .notEmpty()
    .withMessage("SEO ID is required")
    .isMongoId()
    .withMessage("Invalid SEO ID format"),
  handleValidationErrors,
];

export const validateGetByPath = [
  query("path")
    .notEmpty()
    .withMessage("SEO path is required")
    .isString()
    .withMessage("SEO path must be a string")
    .trim(),
  handleValidationErrors,
];

export const validateCreate = [...validateSeoFields, handleValidationErrors];

export const validateUpdate = [
  param("id")
    .notEmpty()
    .withMessage("SEO ID is required")
    .isMongoId()
    .withMessage("Invalid SEO ID format"),
  ...validateSeoFields,
  handleValidationErrors,
];

export const validateRemove = [
  param("id")
    .notEmpty()
    .withMessage("SEO ID is required")
    .isMongoId()
    .withMessage("Invalid SEO ID format"),
  handleValidationErrors,
];
