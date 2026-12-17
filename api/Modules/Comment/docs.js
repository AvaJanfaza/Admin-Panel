/**
 * @swagger
 * /api/comments:
 *   get:
 *     summary: Get all comments (Admin)
 *     tags:
 *       - Comments
 *     security:
 *       - bearerAuth: []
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
 *         example: -createdAt
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *         example: content,rate
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userId,productId
 *     responses:
 *       200:
 *         description: List of comments
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */
/**
 * @swagger
 * /api/comments:
 *   post:
 *     summary: Create a new comment
 *     tags:
 *       - Comments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - content
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 687f4b8d5d2c9d9e12345678
 *               content:
 *                 type: string
 *                 example: Great quality product.
 *               rate:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
/**
 * @swagger
 * /api/comments/{id}:
 *   get:
 *     summary: Get all published comments for a product
 *     tags:
 *       - Comments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product ID
 *         schema:
 *           type: string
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
 *         example: content,rate,userId
 *     responses:
 *       200:
 *         description: Product comments
 *       404:
 *         description: Product not found
 */
/**
 * @swagger
 * /api/comments/reply/{id}:
 *   post:
 *     summary: Reply to a comment
 *     tags:
 *       - Comments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Parent comment ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - content
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 687f4b8d5d2c9d9e12345678
 *               content:
 *                 type: string
 *                 example: Thank you for your feedback.
 *     responses:
 *       201:
 *         description: Reply created successfully
 *       401:
 *         description: Unauthorized
 */
/**
 * @swagger
 * /api/comments/{id}:
 *   patch:
 *     summary: Toggle comment publish status
 *     tags:
 *       - Comments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Comment ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Publish status updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */
/**
 * @swagger
 * /api/comments/{id}:
 *   delete:
 *     summary: Delete a comment and its replies
 *     tags:
 *       - Comments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Comment ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment removed successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */