/**
 * @swagger
 * /api/blog-comments:
 *   get:
 *     summary: Get all blog comments (Admin)
 *     tags:
 *       - Blog Comments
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
 *         example: content,isPublished
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userId,blogId
 *     responses:
 *       200:
 *         description: List of blog comments
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */

/**
 * @swagger
 * /api/blog-comments:
 *   post:
 *     summary: Create a new blog comment
 *     tags:
 *       - Blog Comments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - blogId
 *               - content
 *             properties:
 *               blogId:
 *                 type: string
 *                 example: 687f4b8d5d2c9d9e12345678
 *               content:
 *                 type: string
 *                 example: Fascinating read, thanks for sharing.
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
 * /api/blog-comments/{id}:
 *   get:
 *     summary: Get all published comments for a blog post
 *     tags:
 *       - Blog Comments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Blog ID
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
 *     responses:
 *       200:
 *         description: Blog comments list
 *       404:
 *         description: Blog not found
 */

/**
 * @swagger
 * /api/blog-comments/reply/{id}:
 *   post:
 *     summary: Reply to a blog comment
 *     tags:
 *       - Blog Comments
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
 *               - blogId
 *               - content
 *             properties:
 *               blogId:
 *                 type: string
 *                 example: 687f4b8d5d2c9d9e12345678
 *               content:
 *                 type: string
 *                 example: I agree with this point!
 *     responses:
 *       201:
 *         description: Reply created successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/blog-comments/{id}:
 *   patch:
 *     summary: Toggle blog comment publish status
 *     tags:
 *       - Blog Comments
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
 *
 *   delete:
 *     summary: Delete a blog comment and its replies
 *     tags:
 *       - Blog Comments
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
