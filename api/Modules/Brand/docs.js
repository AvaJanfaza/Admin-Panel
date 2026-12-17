/**
 * @swagger
 * tags:
 *   - name: Brands
 *     description: Product Brand Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     Brand:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "686ab5c27afce9f0a54cf9b1"
 *         title:
 *           type: string
 *           example: Apple
 *         slug:
 *           type: string
 *           example: apple
 *         image:
 *           type: string
 *           example: uploads/brands/apple.png
 *         isPublished:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateBrand:
 *       type: object
 *       required:
 *         - title
 *         - slug
 *       properties:
 *         title:
 *           type: string
 *           example: Apple
 *         slug:
 *           type: string
 *           example: apple
 *         image:
 *           type: string
 *           example: uploads/brands/apple.png
 *         isPublished:
 *           type: boolean
 *           example: true
 *
 *     UpdateBrand:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           example: Apple
 *         slug:
 *           type: string
 *           example: apple
 *         image:
 *           type: string
 *           example: uploads/brands/apple-new.png
 *         isPublished:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /api/brands:
 *   get:
 *     summary: Get all brands
 *     tags:
 *       - Brands
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search by title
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
 *         description: List of brands
 *
 *   post:
 *     summary: Create a new brand
 *     tags:
 *       - Brands
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateBrand'
 *     responses:
 *       201:
 *         description: Brand created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/brands/{id}:
 *   get:
 *     summary: Get brand by ID
 *     tags:
 *       - Brands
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
 *         description: Brand details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Brand'
 *       404:
 *         description: Brand not found
 *
 *   patch:
 *     summary: Update a brand
 *     tags:
 *       - Brands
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
 *             $ref: '#/components/schemas/UpdateBrand'
 *     responses:
 *       200:
 *         description: Brand updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Brand not found
 *
 *   delete:
 *     summary: Delete a brand
 *     description: Brand cannot be deleted if it has related products.
 *     tags:
 *       - Brands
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
 *         description: Brand deleted successfully
 *       400:
 *         description: Brand contains products
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Brand not found
 */