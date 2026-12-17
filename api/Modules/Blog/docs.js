/**
 * @swagger
 * tags:
 *   - name: Blogs
 *     description: Blog Post Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     Blog:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "686ab5c27afce9f0a54cf9b1"
 *         title:
 *           type: string
 *           example: "Introduction to JavaScript ES2026"
 *         description:
 *           type: string
 *           example: "In this blog post, we look at the latest updates to JavaScript ES2026."
 *         summary:
 *           type: string
 *           example: "A summary of ES2026 updates."
 *         image:
 *           type: string
 *           example: "seed_12345.webp"
 *         authorId:
 *           type: string
 *           nullable: true
 *           example: "686ab5c27afce9f0a54cf9b5"
 *         isPublished:
 *           type: boolean
 *           example: true
 *         slug:
 *           type: string
 *           example: "introduction-to-javascript-es2026"
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           example: ["javascript", "programming", "webdev"]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateBlog:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         title:
 *           type: string
 *           example: "Introduction to JavaScript ES2026"
 *         description:
 *           type: string
 *           example: "In this blog post, we look at the latest updates to JavaScript ES2026."
 *         summary:
 *           type: string
 *           example: "A summary of ES2026 updates."
 *         image:
 *           type: string
 *           example: "seed_12345.webp"
 *         isPublished:
 *           type: boolean
 *           example: true
 *         slug:
 *           type: string
 *           example: "introduction-to-javascript-es2026"
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           example: ["javascript", "programming"]
 *
 *     UpdateBlog:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           example: "Introduction to JavaScript ES2026 (Updated)"
 *         description:
 *           type: string
 *           example: "Updated content for the post."
 *         summary:
 *           type: string
 *           example: "Updated summary."
 *         image:
 *           type: string
 *           example: "seed_54321.webp"
 *         isPublished:
 *           type: boolean
 *           example: false
 *         slug:
 *           type: string
 *           example: "introduction-to-javascript-es2026-updated"
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           example: ["javascript", "coding"]
 */

/**
 * @swagger
 * /api/blogs:
 *   get:
 *     summary: Retrieve all blog posts
 *     tags:
 *       - Blogs
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search keyword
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
 *         description: A list of blogs.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Blog'
 *
 *   post:
 *     summary: Create a new blog post (Admin/SuperAdmin)
 *     tags:
 *       - Blogs
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateBlog'
 *     responses:
 *       201:
 *         description: Blog post created successfully.
 *       400:
 *         description: Validation error.
 *       401:
 *         description: Unauthorized.
 */

/**
 * @swagger
 * /api/blogs/{id}:
 *   get:
 *     summary: Get a blog post by ID or Slug
 *     tags:
 *       - Blogs
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The blog post ID or Slug
 *     responses:
 *       200:
 *         description: Blog post details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Blog'
 *       404:
 *         description: Blog post not found
 *
 *   patch:
 *     summary: Update an existing blog post (Admin/SuperAdmin)
 *     tags:
 *       - Blogs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The blog post ID or Slug
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateBlog'
 *     responses:
 *       200:
 *         description: Blog post updated successfully.
 *       401:
 *         description: Unauthorized.
 *       404:
 *         description: Blog post not found.
 *
 *   delete:
 *     summary: Delete a blog post (Admin/SuperAdmin)
 *     tags:
 *       - Blogs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The blog post ID or Slug
 *     responses:
 *       200:
 *         description: Blog post deleted successfully.
 *       401:
 *         description: Unauthorized.
 *       404:
 *         description: Blog post not found.
 */
