import { fileURLToPath } from "url";
import path from "path";
import express from "express";
import morgan from "morgan";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoSanitize from "./Middleware/mongoSanitize.js";
import { catchError } from "vanta-api";
import { exportValidation } from "./Middleware/exportValidation.js";
import authRouter from "./Modules/Auth/auth.js";
import brandRouter from "./Modules/Brand/brand.js";
import commentRouter from "./Modules/Comment/comment.js";
import categoryRouter from "./Modules/Category/category.js";
import variantRouter from "./Modules/Variant/variant.js";
import isLogin from "./Middleware/isLogin.js";
import addressRouter from "./Modules/Address/address.js";
import userRouter from "./Modules/User/user.js";
import sliderRouter from "./Modules/Slider/slider.js";
import searchRouter from "./Modules/Search/search.js";
import productRouter from "./Modules/Product/product.js";
import productVariantRouter from "./Modules/ProductVariant/productVariant.js";
import cartRouter from "./Modules/Cart/cart.js";
import discountRouter from "./Modules/DiscountCode/discount.js";
import orderRouter from "./Modules/Order/order.js";
import uploadRouter from "./Modules/Upload/upload.js";
import reportRouter from "./Modules/Report/report.js";
import seoRouter from "./Modules/Seo/seo.js";
import ticketRouter from "./Modules/Ticket/ticket.js";
import blogRouter from "./Modules/Blog/blog.js";
import blogCommentRouter from "./Modules/BlogComment/blogComment.js";
import { getRobots, getSitemap } from "./Modules/Seo/seoPublic.js";
import nodeCron from "node-cron";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { swaggerSpec } from "./Utils/Swagger.js";
import { verifyPendingOrdersCron } from "./Modules/Order/orderCn.js";
import isAdmin from "./Middleware/isAdmin.js";
const __filename = fileURLToPath(import.meta.url);
export const __dirname = path.dirname(__filename);

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes",
  },
});

const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many authentication attempts, please try again after 5 minutes",
  },
});

nodeCron.schedule("*/20 * * * *", async () => {
  try {
    await verifyPendingOrdersCron();
  } catch (error) {
    console.log("Verify pending orders cron failed:", error.message);
  }
});

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false,
  }),
);  
app.use(
  cors({
    origin: "*",
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(mongoSanitize);
app.use("/api/auth", authLimiter);
app.use("/api", limiter);
app.use(exportValidation);
app.use("/upload", express.static(`${__dirname}/Public`));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/auth", authRouter);
app.use("/api/brands", brandRouter);
app.use("/api/comments", commentRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/discounts", discountRouter);
app.use("/api/search", searchRouter);
app.use("/api/variants", variantRouter);
app.use("/api/products", productRouter);
app.use("/api/carts", isLogin, cartRouter);
app.use("/api/orders", orderRouter);
app.use("/api/product-variants", productVariantRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/addresses", isLogin, addressRouter);
app.use("/api/sliders", sliderRouter);
app.use("/api/seo", seoRouter);
app.use("/api/reports", isAdmin, reportRouter);
app.use("/api/users", isLogin, userRouter);
app.use("/api/tickets", isLogin, ticketRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/blog-comments", blogCommentRouter);
app.get("/robots.txt", getRobots);
app.get("/sitemap.xml", getSitemap);
app.use((req, res, next) => {
  return res.status(404).json({
    success: false,
    message: "Route Not Found",
  });
});
app.use(catchError);
export default app;
