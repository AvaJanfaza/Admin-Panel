/**
 * @swagger
 * tags:
 *   name: Product Variant
 *   description: Product Variant management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     ProductVariant:
 *       type: object
 *       required:
 *         - productId
 *         - variantId
 *         - quantity
 *         - price
 *       properties:
 *         _id:
 *           type: string
 *         productId:
 *           type: string
 *         variantId:
 *           type: string
 *         quantity:
 *           type: integer
 *         price:
 *           type: number
 *         discountPercent:
 *           type: number
 *         finalPrice:
 *           type: number
 *         boughtCount:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /product-variant:
 *   get:
 *     summary: Get all product variants
 *     tags: [Product Variant]
 *     parameters:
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
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product variants retrieved successfully
 */

/**
 * @swagger
 * /product-variant/{id}:
 *   get:
 *     summary: Get product variant by id
 *     tags: [Product Variant]
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product variant retrieved successfully
 */

/**
 * @swagger
 * /product-variant:
 *   post:
 *     summary: Create product variant
 *     tags: [Product Variant]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductVariant'
 *     responses:
 *       201:
 *         description: Product variant created successfully
 */

/**
 * @swagger
 * /product-variant/{id}:
 *   patch:
 *     summary: Update product variant
 *     tags: [Product Variant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductVariant'
 *     responses:
 *       201:
 *         description: Product variant updated successfully
 */

/**
 * @swagger
 * /product-variant/{id}:
 *   delete:
 *     summary: Delete product variant
 *     tags: [Product Variant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product variant deleted successfully
 */