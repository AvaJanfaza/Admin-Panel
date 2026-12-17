/**
 * @swagger
 * tags:
 *   - name: Slider
 *     description: Slider management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Slider:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6856d52dc2c0b8a2d8b1d111
 *         image:
 *           type: string
 *           example: sliders/slider-1.webp
 *         title:
 *           type: string
 *           example: Summer Sale
 *         href:
 *           type: string
 *           format: uri
 *           example: https://example.com/products
 *         path:
 *           type: string
 *           example: /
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
 *     SliderInput:
 *       type: object
 *       required:
 *         - image
 *         - title
 *         - href
 *         - path
 *       properties:
 *         image:
 *           type: string
 *           example: sliders/banner.webp
 *         title:
 *           type: string
 *           example: Black Friday
 *         href:
 *           type: string
 *           format: uri
 *           example: https://example.com/category/mobile
 *         path:
 *           type: string
 *           example: /
 *         isPublished:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /api/sliders:
 *   get:
 *     summary: Get all sliders
 *     tags: [Slider]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search by title or path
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
 *           example: createdAt,-title
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *           example: title,image,isPublished
 *     responses:
 *       200:
 *         description: List of sliders
 *
 *   post:
 *     summary: Create slider
 *     tags: [Slider]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SliderInput'
 *     responses:
 *       200:
 *         description: Slider created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/sliders/{id}:
 *   get:
 *     summary: Get slider by id
 *     tags: [Slider]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Slider found
 *       404:
 *         description: Slider not found
 *
 *   patch:
 *     summary: Update slider
 *     tags: [Slider]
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
 *             $ref: '#/components/schemas/SliderInput'
 *     responses:
 *       200:
 *         description: Slider updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Slider not found
 *
 *   delete:
 *     summary: Delete slider
 *     tags: [Slider]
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
 *         description: Slider removed successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Slider not found
 */