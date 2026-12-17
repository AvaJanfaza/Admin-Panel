/**
 * @swagger
 * tags:
 *   - name: Variants
 *     description: Product Variant Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     Variant:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "686ab5c27afce9f0a54cf9b1"
 *         type:
 *           type: string
 *           enum:
 *             - color
 *             - size
 *           example: color
 *         value:
 *           type: string
 *           example: Red
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateVariant:
 *       type: object
 *       required:
 *         - type
 *         - value
 *       properties:
 *         type:
 *           type: string
 *           enum:
 *             - color
 *             - size
 *           example: color
 *         value:
 *           type: string
 *           example: Red
 *
 *     UpdateVariant:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *           enum:
 *             - color
 *             - size
 *           example: size
 *         value:
 *           type: string
 *           example: XL
 */

/**
 * @swagger
 * /api/variants:
 *   get:
 *     summary: Get all variants
 *     tags:
 *       - Variants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search by variant value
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
 *     responses:
 *       200:
 *         description: Variants retrieved successfully
 *
 *   post:
 *     summary: Create a new variant
 *     tags:
 *       - Variants
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateVariant'
 *     responses:
 *       201:
 *         description: Variant created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/variants/{id}:
 *   get:
 *     summary: Get variant by ID
 *     tags:
 *       - Variants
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
 *         description: Variant retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Variant'
 *       404:
 *         description: Variant not found
 *
 *   patch:
 *     summary: Update variant
 *     tags:
 *       - Variants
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
 *             $ref: '#/components/schemas/UpdateVariant'
 *     responses:
 *       200:
 *         description: Variant updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Variant not found
 *
 *   delete:
 *     summary: Delete variant
 *     description: |
 *       Deletes a variant.
 *
 *       A variant cannot be deleted if it is used by any product variant.
 *     tags:
 *       - Variants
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
 *         description: Variant deleted successfully
 *       400:
 *         description: Variant is used by one or more product variants
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Variant not found
 */