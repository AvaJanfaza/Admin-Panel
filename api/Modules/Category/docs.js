/**
 * @swagger
 * tags:
 *   - name: Categories
 *     description: Product Category Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     Category:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "686ab5c27afce9f0a54cf9b1"
 *         title:
 *           type: string
 *           example: Mobile Phones
 *         slug:
 *           type: string
 *           example: mobile-phones
 *         image:
 *           type: string
 *           example: uploads/categories/mobile.png
 *         isPublished:
 *           type: boolean
 *           example: true
 *         supCategoryId:
 *           type: string
 *           nullable: true
 *           example: "686ab5c27afce9f0a54cf9b5"
 *         subCategoryIds:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "686ab5c27afce9f0a54cf9b5"
 *             - "686ab5c27afce9f0a54cf9b6"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateCategory:
 *       type: object
 *       required:
 *         - title
 *         - slug
 *       properties:
 *         title:
 *           type: string
 *           example: Mobile Phones
 *         slug:
 *           type: string
 *           example: mobile-phones
 *         image:
 *           type: string
 *           example: uploads/categories/mobile.png
 *         supCategoryId:
 *           type: string
 *           nullable: true
 *           example: "686ab5c27afce9f0a54cf9b5"
 *         subCategoryIds:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "686ab5c27afce9f0a54cf9b5"
 *             - "686ab5c27afce9f0a54cf9b6"
 *         isPublished:
 *           type: boolean
 *           example: true
 *
 *     UpdateCategory:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           example: Smartphones
 *         slug:
 *           type: string
 *           example: smartphones
 *         image:
 *           type: string
 *           example: uploads/categories/smartphones.png
 *         subCategoryIds:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "686ab5c27afce9f0a54cf9b5"
 *             - "686ab5c27afce9f0a54cf9b6"
 *         supCategoryId:
 *           type: string
 *           nullable: true
 *           example: "686ab5c27afce9f0a54cf9b5"
 *         isPublished:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Get all categories
 *     tags:
 *       - Categories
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
 *           example: supCategoryId
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *
 *   post:
 *     summary: Create a new category
 *     tags:
 *       - Categories
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCategory'
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/categories/{id}:
 *   get:
 *     summary: Get category by ID
 *     tags:
 *       - Categories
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
 *         description: Category retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       404:
 *         description: Category not found
 *
 *   patch:
 *     summary: Update category
 *     tags:
 *       - Categories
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
 *             $ref: '#/components/schemas/UpdateCategory'
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category not found
 *
 *   delete:
 *     summary: Delete category
 *     description: |
 *       Deletes a category.
 *
 *       The category cannot be deleted if:
 *       - It is assigned to one or more products.
 *       - It has child categories.
 *     tags:
 *       - Categories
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
 *         description: Category deleted successfully
 *       400:
 *         description: Category contains products or child categories
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category not found
 */