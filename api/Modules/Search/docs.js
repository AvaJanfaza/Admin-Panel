/**
 * @swagger
 * tags:
 *   - name: Search
 *     description: Global search across products, categories and brands
 */

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search products, categories and brands
 *     description: |
 *       Performs a global search on Products, Categories and Brands.
 *
 *       Public users receive only published records.
 *       Admins and SuperAdmins receive all records.
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         description: Search keyword
 *         schema:
 *           type: string
 *           example: iphone
 *
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 10
 *
 *       - in: query
 *         name: sort
 *         description: |
 *           Allowed fields:
 *           title,
 *           slug,
 *           createdAt,
 *           updatedAt,
 *           isPublished,
 *           minPrice,
 *           maxPrice,
 *           ratingAvg,
 *           boughtCount
 *         schema:
 *           type: string
 *           example: -createdAt
 *
 *       - in: query
 *         name: fields
 *         description: Select specific fields
 *         schema:
 *           type: string
 *           example: title,image,minPrice,maxPrice
 *
 *       - in: query
 *         name: populate
 *         description: |
 *           Allowed values:
 *           supCategoryId,
 *           brandId,
 *           categoryIds,
 *           defaultProductVariantId,
 *           productVariantIds,
 *           variantIds
 *         schema:
 *           type: string
 *           example: brandId,categoryIds
 *
 *     responses:
 *       200:
 *         description: Search completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: object
 *                       description: Paginated products result
 *                     brands:
 *                       type: object
 *                       description: Paginated brands result
 *                     categories:
 *                       type: object
 *                       description: Paginated categories result
 *
 *       404:
 *         description: No matching product, category or brand found
 *
 *       400:
 *         description: Validation error
 */