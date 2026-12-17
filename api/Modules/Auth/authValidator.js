import { body, validationResult } from "express-validator";
import { HandleERROR } from "vanta-api";
import  {handleValidationErrors}  from "./../../Utils/handleValidationError.js";

const phoneNumberRule = () =>
  body("phoneNumber")
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
    .withMessage("Please provide a valid phone number");

const codeRule = () =>
  body("code")
    .notEmpty()
    .withMessage("OTP code is required")
    .isLength({ min: 4, max: 6 })
    .withMessage("OTP code must be 4 to 6 digits")
    .isNumeric()
    .withMessage("OTP code must contain only numbers");

const passwordRule = () =>
  body("password")
    .notEmpty()
    .withMessage("Password is required");

// New password validation for forgetPassword (strong password)
const newPasswordRule = () =>
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .matches(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$/)
    .withMessage("Password must contain at least one uppercase letter, one lowercase letter, one number, and be at least 8 characters long");

// ---------- Validators for each endpoint ----------
export const validateAuth = [
  phoneNumberRule(),
  handleValidationErrors,
];

export const validateResendCode = [
  phoneNumberRule(),
  handleValidationErrors,
];

export const validateLoginWithOtp = [
  phoneNumberRule(),
  codeRule(),
  handleValidationErrors,
];

export const validateLoginWithPassword = [
  phoneNumberRule(),
  passwordRule(),
  handleValidationErrors,
];

export const validateForgetPassword = [
  phoneNumberRule(),
  codeRule(),
  newPasswordRule(),
  handleValidationErrors,
];