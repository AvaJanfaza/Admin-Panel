import { Router } from "express";
import isAdmin from "../../Middleware/isAdmin.js";
import {
    dashboardSummary,
    salesStatusSummary,
    revenueTrend,
    userMostBoughtCount,
    userMostAmount,
    categoryMostSellCount,
    topSellingProducts,
    topCategoriesBySales,
    lowStockProductVariants,
    brandPerformance,
    discountPerformance,
    abandonedCarts,
    userGrowth,
    reviewsSummary,
    salesByLocation,
    inventoryStatus,
    variantPerformance,
} from "./reportCn.js";
import {
    validateDashboardSummary,
    validateSalesStatusSummary,
    validateRevenueTrend,
    validateUserMostBought,
    validateUserMostAmount,
    validateCategoryMostSell,
    validateTopProducts,
    validateTopCategories,
    validateLowStock,
    validateBrandPerformance,
    validateDiscountPerformance,
    validateAbandonedCarts,
    validateUserGrowth,
    validateReviewsSummary,
    validateSalesByLocation,
    validateInventoryStatus,
    validateVariantPerformance,
} from "./reportValidator.js";

const reportRouter = Router();

reportRouter.route("/dashboard-summary").get(validateDashboardSummary, dashboardSummary);
reportRouter.route("/sales-status-summary").get(validateSalesStatusSummary, salesStatusSummary);
reportRouter.route("/revenue-trend").get(validateRevenueTrend, revenueTrend);
reportRouter.route("/user-most-bought").get(validateUserMostBought, userMostBoughtCount);
reportRouter.route("/user-most-amount").get(validateUserMostAmount, userMostAmount);
reportRouter.route("/category-most-sell").get(validateCategoryMostSell, categoryMostSellCount);
reportRouter.route("/top-products").get(validateTopProducts, topSellingProducts);
reportRouter.route("/top-categories").get(validateTopCategories, topCategoriesBySales);
reportRouter.route("/low-stock").get(validateLowStock, lowStockProductVariants);
reportRouter.route("/brand-performance").get(validateBrandPerformance, brandPerformance);
reportRouter.route("/discount-performance").get(validateDiscountPerformance, discountPerformance);
reportRouter.route("/abandoned-carts").get(validateAbandonedCarts, abandonedCarts);
reportRouter.route("/user-growth").get(validateUserGrowth, userGrowth);
reportRouter.route("/reviews-summary").get(validateReviewsSummary, reviewsSummary);
reportRouter.route("/sales-by-location").get(validateSalesByLocation, salesByLocation);
reportRouter.route("/inventory-status").get(validateInventoryStatus, inventoryStatus);
reportRouter.route("/variant-performance").get(validateVariantPerformance, variantPerformance);

export default reportRouter;

