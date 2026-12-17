/**
 * @swagger
 * tags:
 *   name: Discounts
 *   description: Discount Code Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     DiscountCode:
 *       type: object
 *       required:
 *         - code
 *         - type
 *         - value
 *       properties:
 *         _id:
 *           type: string
 *           example: 6869b91ad7d3bfcbb2d9e111
 *         code:
 *           type: string
 *           example: SUMMER20
 *         type:
 *           type: string
 *           enum:
 *             - percentage
 *             - fixed
 *         value:
 *           type: number
 *           example: 20
 *         minPrice:
 *           type: number
 *           example: 100
 *         maxPrice:
 *           type: number
 *           example: 1000
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         freeShipping:
 *           type: boolean
 *           example: false
 *         maxUsage:
 *           type: integer
 *           example: 2
 *         isPublished:
 *           type: boolean
 *           example: true
 *         userIdUsed:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DiscountUserUsage'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     DiscountUserUsage:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *           example: 6869b91ad7d3bfcbb2d9e123
 *         count:
 *           type: integer
 *           example: 1
 *
 *     DiscountCreate:
 *       type: object
 *       required:
 *         - code
 *         - type
 *         - value
 *       properties:
 *         code:
 *           type: string
 *           example: SUMMER20
 *         type:
 *           type: string
 *           enum:
 *             - percentage
 *             - fixed
 *         value:
 *           type: number
 *           example: 20
 *         minPrice:
 *           type: number
 *           example: 100
 *         maxPrice:
 *           type: number
 *           example: 1000
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         freeShipping:
 *           type: boolean
 *           example: false
 *         maxUsage:
 *           type: integer
 *           example: 2
 *         isPublished:
 *           type: boolean
 *           example: true
 *
 *     DiscountUpdate:
 *       type: object
 *       properties:
 *         code:
 *           type: string
 *         type:
 *           type: string
 *           enum:
 *             - percentage
 *             - fixed
 *         value:
 *           type: number
 *         minPrice:
 *           type: number
 *         maxPrice:
 *           type: number
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         freeShipping:
 *           type: boolean
 *         maxUsage:
 *           type: integer
 *         isPublished:
 *           type: boolean
 *
 *     CheckDiscountCode:
 *       type: object
 *       required:
 *         - code
 *       properties:
 *         code:
 *           type: string
 *           example: SUMMER20
 */


/**
 * @swagger
 * /api/discounts:
 *   get:
 *     summary: Get all discount codes
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search by code
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         example: -createdAt
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *         example: code,value,type
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userIdUsed
 *     responses:
 *       200:
 *         description: List of discount codes
 *       401:
 *         description: Unauthorized
 */


/**
 * @swagger
 * /api/discounts:
 *   post:
 *     summary: Create new discount code
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DiscountCreate'
 *     responses:
 *       201:
 *         description: Discount code created successfully
 *       400:
 *         description: Validation error
 */


/**
 * @swagger
 * /api/discounts/{id}:
 *   get:
 *     summary: Get discount code by ID
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Discount code
 *       404:
 *         description: Not found
 */


/**
 * @swagger
 * /api/discounts/{id}:
 *   patch:
 *     summary: Update discount code
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DiscountUpdate'
 *     responses:
 *       201:
 *         description: Updated successfully
 *       400:
 *         description: Validation error
 */


/**
 * @swagger
 * /api/discounts/{id}:
 *   delete:
 *     summary: Delete discount code
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Deleted successfully
 *       400:
 *         description: Cannot delete used discount
 */


/**
 * @swagger
 * /api/discounts/check:
 *   post:
 *     summary: Check discount code for current user's cart
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CheckDiscountCode'
 *     responses:
 *       200:
 *         description: Discount applied successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 totalPrice: 500
 *                 finalPrice: 450
 *                 finalPriceAfterDiscount: 360
 *       400:
 *         description: Invalid or expired discount code
 */