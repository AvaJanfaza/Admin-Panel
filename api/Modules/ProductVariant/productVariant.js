import { Router } from "express";
import { getAll, getOne, create, update, remove } from "./productVariantCn.js";
import {
  validateGetAll,
  validateGetOne,
  validateCreate,
  validateUpdate,
  validateRemove,
} from "./productVariantValidator.js";
import isAdmin from "../../Middleware/isAdmin.js";

const productVariantRouter = Router();
productVariantRouter
  .route("/")
  .get(validateGetAll, getAll)
  .post(isAdmin, validateCreate, create);
productVariantRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin, validateUpdate, update)
  .delete(isAdmin, validateRemove, remove);

export default productVariantRouter;
