import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetOne,
  validateRemove,
  validateUpdate,
} from "./brandValidator.js";
import { create, getAll, getOne, remove, update } from "./brandCn.js";
import isAdmin from "../../Middleware/isAdmin.js";
const brandRouter = Router();
brandRouter.route("/").get(validateGetAll, getAll).post(isAdmin,validateCreate, create);
brandRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin,validateUpdate, update)
  .delete(isAdmin,validateRemove, remove);

export default brandRouter