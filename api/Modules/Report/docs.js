/**
 * @swagger
 * tags:
 *   - name: Reports
 *     description: Dashboard and analytics reports
 */

/**
 * @swagger
 * /reports/dashboard-summary:
 *   get:
 *     summary: Dashboard summary
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter orders from this date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter orders until this date
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalUsers:
 *                       type: integer
 *                     activeUsers:
 *                       type: integer
 *                     newUsersLast7Days:
 *                       type: integer
 *                     totalProducts:
 *                       type: integer
 *                     publishedProducts:
 *                       type: integer
 *                     outOfStockProducts:
 *                       type: integer
 *                     totalOrders:
 *                       type: integer
 *                     successOrders:
 *                       type: integer
 *                     pendingOrders:
 *                       type: integer
 *                     failedOrders:
 *                       type: integer
 *                     stockIssueOrders:
 *                       type: integer
 *                     totalRevenue:
 *                       type: number
 *                     averageOrderValue:
 *                       type: number
 *                     totalCategories:
 *                       type: integer
 *                     publishedCategories:
 *                       type: integer
 *                     totalBrands:
 *                       type: integer
 *                     publishedBrands:
 *                       type: integer
 *                     totalComments:
 *                       type: integer
 *                     publishedComments:
 *                       type: integer
 *                     totalDiscountCodes:
 *                       type: integer
 *                     activeDiscountCodes:
 *                       type: integer
 *                     totalSliders:
 *                       type: integer
 *                     publishedSliders:
 *                       type: integer
 *                     totalAddresses:
 *                       type: integer
 *                     totalCarts:
 *                       type: integer
 *                     cartsWithItems:
 *                       type: integer
 */

/**
 * @swagger
 * /reports/sales-status-summary:
 *   get:
 *     summary: Sales and delivery status summary
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Status statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     statusSummary:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                           count:
 *                             type: integer
 *                     deliverySummary:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           orderDeliveryStatus:
 *                             type: string
 *                           count:
 *                             type: integer
 */

/**
 * @swagger
 * /reports/revenue-trend:
 *   get:
 *     summary: Revenue trend by day
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Revenue trend
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       period:
 *                         type: string
 *                         example: 2026-07-01
 *                       revenue:
 *                         type: number
 *                       orders:
 *                         type: integer
 */
/**
 * @swagger
 * /reports/user-most-bought:
 *   get:
 *     summary: Users with the highest number of successful orders
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter from this date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter until this date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Users ordered by number of successful orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       orderCount:
 *                         type: integer
 *                       user:
 *                         type: object
 */

/**
 * @swagger
 * /reports/user-most-amount:
 *   get:
 *     summary: Users with the highest purchase amount
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Users ranked by purchase amount
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       totalAmount:
 *                         type: number
 *                       user:
 *                         type: object
 */

/**
 * @swagger
 * /reports/category-most-sell:
 *   get:
 *     summary: Categories with highest sold quantity
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Best selling categories
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       totalCount:
 *                         type: integer
 *                       category:
 *                         type: object
 */
/**
 * @swagger
 * /reports/top-products:
 *   get:
 *     summary: Get top selling products
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter from this date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter until this date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Top selling products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Product ID
 *                       soldQuantity:
 *                         type: integer
 *                       product:
 *                         type: object
 *                         description: Product document
 */

/**
 * @swagger
 * /reports/top-categories:
 *   get:
 *     summary: Get top selling categories
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Top selling categories
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Category ID
 *                       soldQuantity:
 *                         type: integer
 *                       category:
 *                         type: object
 *                         description: Category document
 */

/**
 * @swagger
 * /reports/low-stock:
 *   get:
 *     summary: Get product variants with low stock
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Maximum stock quantity to include
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Low stock product variants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       price:
 *                         type: number
 *                       finalPrice:
 *                         type: number
 *                       discountPercent:
 *                         type: number
 *                       boughtCount:
 *                         type: integer
 *                       productId:
 *                         type: object
 *                         description: Populated product document
 */

/**
 * @swagger
 * /reports/brand-performance:
 *   get:
 *     summary: Brand sales and revenue performance
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Brand performance data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Brand ID
 *                       soldQuantity:
 *                         type: integer
 *                       revenue:
 *                         type: number
 *                       brand:
 *                         type: object
 *                         description: Brand document
 */

/**
 * @swagger
 * /reports/discount-performance:
 *   get:
 *     summary: Discount code usage and revenue performance
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Discount performance stats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Discount code ID
 *                       usageCount:
 *                         type: integer
 *                       totalRevenue:
 *                         type: number
 *                       totalPriceBeforeDiscount:
 *                         type: number
 *                       totalDiscountAmount:
 *                         type: number
 *                       discountCode:
 *                         type: object
 *                         description: Discount code document
 */

/**
 * @swagger
 * /reports/abandoned-carts:
 *   get:
 *     summary: Active carts with items that haven't been updated for a given time
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hours
 *         schema:
 *           type: integer
 *           default: 24
 *         description: Number of hours since last cart update to consider as abandoned
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of abandoned carts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       userId:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           phoneNumber:
 *                             type: string
 *                           fullName:
 *                             type: string
 *                       items:
 *                         type: array
 *                         items:
 *                           type: object
 *                       totalPrice:
 *                         type: number
 *                       finalPrice:
 *                         type: number
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 */

/**
 * @swagger
 * /reports/user-growth:
 *   get:
 *     summary: User signups trend over time
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly]
 *           default: daily
 *     responses:
 *       200:
 *         description: User signup trend list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       period:
 *                         type: string
 *                       count:
 *                         type: integer
 */

/**
 * @swagger
 * /reports/reviews-summary:
 *   get:
 *     summary: High-level review statistics and ratings breakdown
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Overall ratings and reviews summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalComments:
 *                       type: integer
 *                     approvedComments:
 *                       type: integer
 *                     averageRating:
 *                       type: number
 *                     breakdown:
 *                       type: object
 *                       properties:
 *                         1:
 *                           type: integer
 *                         2:
 *                           type: integer
 *                         3:
 *                           type: integer
 *                         4:
 *                           type: integer
 *                         5:
 *                           type: integer
 */

/**
 * @swagger
 * /reports/sales-by-location:
 *   get:
 *     summary: Sales and revenue distribution grouped by province and city
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Sales locations data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       province:
 *                         type: string
 *                       city:
 *                         type: string
 *                       orderCount:
 *                         type: integer
 *                       totalRevenue:
 *                         type: number
 */

/**
 * @swagger
 * /reports/inventory-status:
 *   get:
 *     summary: Inventory counts, value, and stock status breakdown
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Stock quantity threshold to classify as low stock
 *     responses:
 *       200:
 *         description: Inventory status overview
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalProducts:
 *                       type: integer
 *                     totalVariants:
 *                       type: integer
 *                     totalStockQuantity:
 *                       type: integer
 *                     totalStockValue:
 *                       type: number
 *                     outOfStockCount:
 *                       type: integer
 *                     lowStockCount:
 *                       type: integer
 *                     healthyStockCount:
 *                       type: integer
 *                     threshold:
 *                       type: integer
 */

/**
 * @swagger
 * /reports/variant-performance:
 *   get:
 *     summary: Product variants (sizes, colors) sales performance
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Variant performance data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       variantType:
 *                         type: string
 *                         example: color
 *                       variantValue:
 *                         type: string
 *                         example: Red
 *                       soldQuantity:
 *                         type: integer
 *                       revenue:
 *                         type: number
 */