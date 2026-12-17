/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management and payment APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     OrderItem:
 *       type: object
 *       required:
 *         - productId
 *         - productVariantId
 *         - brandId
 *         - cartQuantity
 *       properties:
 *         productId:
 *           type: string
 *           example: 6869c6e5b02e60ef76d6c001
 *         productVariantId:
 *           type: object
 *           description: Snapshot of purchased product variant.
 *         categoryIds:
 *           type: array
 *           items:
 *             type: string
 *         brandId:
 *           type: string
 *         cartQuantity:
 *           type: integer
 *           example: 2
 *
 *     StockIssueItem:
 *       type: object
 *       properties:
 *         productVariantId:
 *           type: object
 *         cartQuantity:
 *           type: integer
 *           example: 3
 *         sufficientQuantity:
 *           type: integer
 *           example: 1
 *
 *     Order:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6869c6e5b02e60ef76d6c123
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         totalPrice:
 *           type: number
 *           example: 4500
 *         finalPrice:
 *           type: number
 *           example: 3900
 *         finalPriceAfterDiscount:
 *           type: number
 *           example: 3500
 *         paymentPrice:
 *           type: number
 *           example: 3500
 *         status:
 *           type: string
 *           enum:
 *             - pending
 *             - failed
 *             - success
 *             - stockIssue
 *         orderDeliveryStatus:
 *           type: string
 *           enum:
 *             - pending
 *             - processing
 *             - shipped
 *             - delivered
 *             - cancel
 *         freeShipping:
 *           type: boolean
 *         authority:
 *           type: string
 *           example: A00000000000000000000000000000123456
 *         refId:
 *           type: string
 *           example: "87452365"
 *         userId:
 *           type: string
 *         discountCodeId:
 *           type: string
 *         address:
 *           type: object
 *           description: Snapshot of user's shipping address.
 *         stockIssueItems:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/StockIssueItem'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     PaymentRequest:
 *       type: object
 *       required:
 *         - addressId
 *       properties:
 *         addressId:
 *           type: string
 *           example: 6869c6e5b02e60ef76d6c111
 *         code:
 *           type: string
 *           example: SUMMER20
 *           description: Optional discount code.
 *
 *     VerifyPaymentRequest:
 *       type: object
 *       required:
 *         - authority
 *       properties:
 *         authority:
 *           type: string
 *           example: A00000000000000000000000000000123456
 *
 *     UpdateOrder:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum:
 *             - pending
 *             - failed
 *             - success
 *             - stockIssue
 *         orderDeliveryStatus:
 *           type: string
 *           enum:
 *             - pending
 *             - processing
 *             - shipped
 *             - delivered
 *             - cancel
 *         refId:
 *           type: string
 *           example: "87452365"
 *
 *     PaymentResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *           example: Go To Bank Gateway
 *         data:
 *           type: object
 *           properties:
 *             bankUrl:
 *               type: string
 *               example: https://payment.zarinpal.com/pg/StartPay/A00000000000000000000000000000123456
 *
 *     VerifyResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *           example: Order paid successfully
 *         data:
 *           $ref: '#/components/schemas/Order'
 */
/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders
 *     description: |
 *       Returns paginated orders.
 *
 *       - Users can only retrieve their own orders.
 *       - Admins can retrieve all orders.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search keyword.
 *
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         example: 1
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         example: 10
 *
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         example: -createdAt
 *         description: >
 *           Allowed fields:
 *           totalPrice,
 *           finalPrice,
 *           finalPriceAfterDiscount,
 *           status,
 *           orderDeliveryStatus,
 *           freeShipping,
 *           createdAt,
 *           updatedAt
 *
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *         example: status,finalPrice,userId
 *
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userId,discountCodeId
 *
 *     responses:
 *       200:
 *         description: Orders retrieved successfully.
 *
 *       401:
 *         description: Unauthorized.
 */


/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get single order
 *     description: |
 *       Returns one order.
 *
 *       Users can access only their own orders.
 *       Admins can access every order.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 6869c6e5b02e60ef76d6c123
 *
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *         example: items,status,totalPrice
 *
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userId,discountCodeId
 *
 *     responses:
 *       200:
 *         description: Order retrieved successfully.
 *
 *       404:
 *         description: Order not found.
 *
 *       401:
 *         description: Unauthorized.
 */


/**
 * @swagger
 * /api/orders/{id}:
 *   patch:
 *     summary: Update an order
 *     description: |
 *       **Admin only**
 *
 *       Allowed fields:
 *
 *       - status
 *       - orderDeliveryStatus
 *       - refId
 *
 *       All calculated fields (prices, items, userId, authority, address,
 *       discountCodeId, paymentPrice, etc.) cannot be updated manually.
 *
 *     tags: [Orders]
 *
 *     security:
 *       - bearerAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 6869c6e5b02e60ef76d6c123
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrder'
 *
 *     responses:
 *       200:
 *         description: Order updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Order Updated Successfully
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *
 *       400:
 *         description: Validation error.
 *
 *       401:
 *         description: Unauthorized.
 *
 *       403:
 *         description: Admin access required.
 *
 *       404:
 *         description: Order not found.
 */
/**
 * @swagger
 * /api/orders/payment:
 *   post:
 *     summary: Create a payment request
 *     description: |
 *       Creates a new order from the authenticated user's cart and
 *       generates a ZarinPal payment URL.
 *
 *       Workflow:
 *       - Updates the user's cart.
 *       - Validates stock.
 *       - Validates the discount code (if provided).
 *       - Creates an order.
 *       - Sends a payment request to ZarinPal.
 *       - Returns the payment gateway URL.
 *
 *       Notes:
 *       - Items are taken from the user's cart.
 *       - Address is copied into the order.
 *       - Prices are calculated automatically.
 *       - Discount code is optional.
 *
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentRequest'
 *
 *     responses:
 *       201:
 *         description: Payment gateway created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentResponse'
 *             example:
 *               success: true
 *               message: Go To Bank Gateway
 *               data:
 *                 bankUrl: https://payment.zarinpal.com/pg/StartPay/A00000000000000000000000000000123456
 *
 *       400:
 *         description: |
 *           Validation error.
 *           Possible reasons:
 *             - Invalid address
 *             - Invalid discount code
 *             - Cart updated because stock changed
 *             - Empty cart
 *
 *       401:
 *         description: Authentication required.
 *
 *       500:
 *         description: ZarinPal gateway error.
 */


/**
 * @swagger
 * /api/orders/verify:
 *   post:
 *     summary: Verify payment
 *     description: |
 *       Verifies a payment using the authority returned by ZarinPal.
 *
 *       Workflow:
 *
 *       - Verifies payment with ZarinPal.
 *       - Clears user's cart.
 *       - Decreases product stock.
 *       - Increases product bought count.
 *       - Increases product variant bought count.
 *       - Saves purchased products for the user.
 *       - Updates discount usage.
 *       - Sets order status.
 *
 *       Possible order statuses:
 *
 *       - success
 *       - failed
 *       - stockIssue
 *
 *     tags: [Orders]
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyPaymentRequest'
 *
 *     responses:
 *       201:
 *         description: Payment verified successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VerifyResponse'
 *             example:
 *               success: true
 *               message: Order paid successfully
 *               data:
 *                 _id: 6869c6e5b02e60ef76d6c123
 *                 status: success
 *                 paymentPrice: 2350
 *                 refId: "987654321"
 *                 freeShipping: false
 *
 *       200:
 *         description: Payment has already been verified.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: payment has been checked successfully
 *
 *       400:
 *         description: |
 *           Payment failed.
 *
 *       404:
 *         description: Order not found.
 */