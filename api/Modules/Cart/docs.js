/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Shopping cart management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CartItem:
 *       type: object
 *       properties:
 *         productId:
 *           type: string
 *           example: "686b5cb2f8138e4fd4db1111"
 *         productVariantId:
 *           type: string
 *           example: "686b5cb2f8138e4fd4db2222"
 *         brandId:
 *           type: string
 *           example: "686b5cb2f8138e4fd4db3333"
 *         categoryIds:
 *           type: array
 *           items:
 *             type: string
 *         cartQuantity:
 *           type: integer
 *           example: 2
 *
 *     Cart:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         userId:
 *           type: string
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/CartItem'
 *         totalPrice:
 *           type: number
 *           example: 3200
 *         finalPrice:
 *           type: number
 *           example: 2800
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     AddCartItem:
 *       type: object
 *       required:
 *         - productVariantId
 *       properties:
 *         productVariantId:
 *           type: string
 *           example: "686b5cb2f8138e4fd4db2222"
 *
 *     CartResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Cart updated successfully
 *         data:
 *           $ref: '#/components/schemas/Cart'
 */

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Get current user's cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CartResponse'
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /cart/clear:
 *   delete:
 *     summary: Clear current user's cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CartResponse'
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /cart/add:
 *   post:
 *     summary: Add one item to cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddCartItem'
 *     responses:
 *       200:
 *         description: Item added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CartResponse'
 *       400:
 *         description: Product is out of stock or quantity exceeded
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /cart/remove:
 *   post:
 *     summary: Remove one quantity of an item from cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddCartItem'
 *     responses:
 *       200:
 *         description: Item removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CartResponse'
 *       400:
 *         description: Product variant not found
 *       401:
 *         description: Unauthorized
 */