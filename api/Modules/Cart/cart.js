import { Router } from "express";
import { getOne, clearCart, addItems, removeItem } from "./cartCn.js";
import { validateGetOne, validateClearCart, validateAddItems, validateRemoveItem } from "./cartValidator.js";

const cartRouter = Router();

cartRouter.get("/", validateGetOne, getOne);
cartRouter.delete("/clear", validateClearCart, clearCart);
cartRouter.post("/add", validateAddItems, addItems);
cartRouter.post("/remove", validateRemoveItem, removeItem);

export default cartRouter;