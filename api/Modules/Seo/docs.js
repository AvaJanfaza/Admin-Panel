/**
 * @swagger
 * tags:
 *   - name: SEO
 *     description: SEO metadata management and public sitemap/robots
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Seo:
 *       type: object
 *       required:
 *         - path
 *         - title
 *       properties:
 *         _id:
 *           type: string
 *         path:
 *           type: string
 *           example: /product/smartphone-xy
 *         title:
 *           type: string
 *           example: Smartphone XY | Best Price
 *         description:
 *           type: string
 *         keywords:
 *           type: array
 *           items:
 *             type: string
 *         canonicalUrl:
 *           type: string
 *         image:
 *           type: string
 *         type:
 *           type: string
 *         metaRobots:
 *           type: string
 *           example: index,follow
 *         openGraph:
 *           type: object
 *           properties:
 *             title:
 *               type: string
 *             description:
 *               type: string
 *             image:
 *               type: string
 *             url:
 *               type: string
 *             siteName:
 *               type: string
 *             locale:
 *               type: string
 *         twitter:
 *           type: object
 *           properties:
 *             card:
 *               type: string
 *             title:
 *               type: string
 *             description:
 *               type: string
 *             image:
 *               type: string
 *             site:
 *               type: string
 *             creator:
 *               type: string
 *         alternateUrls:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               lang:
 *                 type: string
 *               url:
 *                 type: string
 *         additionalMetaTags:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               content:
 *                 type: string
 *         structuredData:
 *           type: string
 *         referenceType:
 *           type: string
 *           example: Product
 *         referenceId:
 *           type: string
 *         priority:
 *           type: number
 *         changefreq:
 *           type: string
 *         publishedAt:
 *           type: string
 *           format: date-time
 *         lastReviewedAt:
 *           type: string
 *           format: date-time
 *         isPublished:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/seo:
 *   get:
 *     summary: Get all SEO metadata entries
 *     tags:
 *       - SEO
 *     parameters:
 *       - in: query
 *         name: q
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
 *         description: SEO metadata retrieved successfully
 *   post:
 *     summary: Create SEO metadata
 *     tags:
 *       - SEO
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Seo'
 *     responses:
 *       201:
 *         description: SEO metadata created successfully
 */

/**
 * @swagger
 * /api/seo/path:
 *   get:
 *     summary: Get published SEO metadata by path
 *     tags:
 *       - SEO
 *     parameters:
 *       - in: query
 *         name: path
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: SEO metadata retrieved successfully
 *       404:
 *         description: SEO metadata not found
 */

/**
 * @swagger
 * /api/seo/{id}:
 *   get:
 *     summary: Get SEO metadata by ID
 *     tags:
 *       - SEO
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: SEO metadata retrieved successfully
 *       404:
 *         description: SEO metadata not found
 *   patch:
 *     summary: Update SEO metadata
 *     tags:
 *       - SEO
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
 *             $ref: '#/components/schemas/Seo'
 *     responses:
 *       200:
 *         description: SEO metadata updated successfully
 *       404:
 *         description: SEO metadata not found
 *   delete:
 *     summary: Delete SEO metadata
 *     tags:
 *       - SEO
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
 *         description: SEO metadata deleted successfully
 *       404:
 *         description: SEO metadata not found
 */

/**
 * @swagger
 * /robots.txt:
 *   get:
 *     summary: Get robots.txt
 *     tags:
 *       - SEO
 *     responses:
 *       200:
 *         description: Robots file served successfully
 * /sitemap.xml:
 *   get:
 *     summary: Get sitemap.xml
 *     tags:
 *       - SEO
 *     responses:
 *       200:
 *         description: Sitemap served successfully
 */
