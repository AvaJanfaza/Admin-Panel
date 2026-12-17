import { Router } from "express";
import {
  validateCreate,
  validateGetAll,
  validateGetOne,
  validateRemove,
  validateUpdate,
} from "./categoryValidator.js";
import { create, getAll, getOne, remove, update } from "./categoryCn.js";
import isAdmin from "../../Middleware/isAdmin.js";
const categoryRouter = Router();
categoryRouter.route("/").get(validateGetAll, getAll).post(isAdmin,validateCreate, create);
categoryRouter
  .route("/:id")
  .get(validateGetOne, getOne)
  .patch(isAdmin,validateUpdate, update)
  .delete(isAdmin,validateRemove, remove);

export default categoryRouter