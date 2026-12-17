import { Router } from "express";
import { getAll, getOne, create, update, remove } from "./variantCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
} from "./variantValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";
const variantRouter = Router();
variantRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(isAdmin, validateCreate, create);
variantRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin, validateUpdate, update)
  .delete(isAdmin, validateRemove, remove);

export default variantRouter;
