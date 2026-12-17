import { body } from "express-validator";
import { handleValidationErrors } from "../../Utils/handleValidationError.js";

export const validateRemoveFile = [
  body("filename")
    .notEmpty()
    .withMessage("Filename is required")
    .isString()
    .withMessage("Filename must be a string"),
  handleValidationErrors,
];
