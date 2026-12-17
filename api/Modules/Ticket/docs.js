/**
 * @swagger
 * /api/tickets:
 *   get:
 *     summary: Get all tickets (User gets owned tickets, Admin gets all)
 *     tags:
 *       - Tickets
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
 *         example: title,status,priority
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *         example: userId,messages.senderId
 *     responses:
 *       200:
 *         description: List of tickets retrieved successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/tickets:
 *   post:
 *     summary: Create a new support ticket
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: Issue with checkout payment
 *               description:
 *                 type: string
 *                 example: I am unable to complete my payment through Zarinpal gateway. It fails after return.
 *               department:
 *                 type: string
 *                 enum: [support, sales, technical, billing]
 *                 example: technical
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *                 example: high
 *     responses:
 *       201:
 *         description: Ticket created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/tickets/{id}:
 *   get:
 *     summary: Get details of a single ticket (must own or be admin)
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Ticket ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ticket details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Ticket not found or access denied
 */

/**
 * @swagger
 * /api/tickets/{id}/reply:
 *   post:
 *     summary: Add a reply to a ticket
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Ticket ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: Thank you. Please check it again, I just tried and it works now.
 *     responses:
 *       200:
 *         description: Reply added successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not ticket owner or admin)
 *       404:
 *         description: Ticket not found
 */

/**
 * @swagger
 * /api/tickets/{id}/status:
 *   patch:
 *     summary: Change ticket status (Users can only close, Admins can set any status)
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Ticket ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, open, answered, closed]
 *                 example: closed
 *     responses:
 *       200:
 *         description: Ticket status updated successfully
 *       400:
 *         description: Invalid status update request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Ticket not found
 */

/**
 * @swagger
 * /api/tickets/{id}:
 *   delete:
 *     summary: Delete a support ticket (Admin only)
 *     tags:
 *       - Tickets
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Ticket ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ticket deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Ticket not found
 */
