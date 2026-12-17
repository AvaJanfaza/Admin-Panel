/**
 * @swagger
 * tags:
 *   - name: Addresses
 *     description: User Address Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     Address:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "6869f4b91b79e1dc4d5dc701"
 *         userId:
 *           type: string
 *           example: "6869f4701b79e1dc4d5dc612"
 *         title:
 *           type: string
 *           example: Home
 *         description:
 *           type: string
 *           example: Next to Central Park
 *         city:
 *           type: string
 *           example: Tehran
 *         province:
 *           type: string
 *           example: Tehran
 *         postalCode:
 *           type: string
 *           example: "1587946511"
 *         receiverFullName:
 *           type: string
 *           example: Ali Reza Aghaee
 *         receiverPhoneNumber:
 *           type: string
 *           example: "09121234567"
 *         plateNumber:
 *           type: string
 *           example: "15"
 *         floor:
 *           type: string
 *           example: "2"
 *         unitNumber:
 *           type: string
 *           example: "5"
 *         lat:
 *           type: number
 *           format: double
 *           example: 35.7219
 *         lng:
 *           type: number
 *           format: double
 *           example: 51.3347
 *         isDefault:
 *           type: boolean
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateAddress:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - city
 *         - province
 *         - postalCode
 *         - receiverFullName
 *         - receiverPhoneNumber
 *         - plateNumber
 *         - lat
 *         - lng
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         city:
 *           type: string
 *         province:
 *           type: string
 *         postalCode:
 *           type: string
 *         receiverFullName:
 *           type: string
 *         receiverPhoneNumber:
 *           type: string
 *         plateNumber:
 *           type: string
 *         floor:
 *           type: string
 *         unitNumber:
 *           type: string
 *         lat:
 *           type: number
 *         lng:
 *           type: number
 *         isDefault:
 *           type: boolean
 *
 *     UpdateAddress:
 *       allOf:
 *         - $ref: '#/components/schemas/CreateAddress'
 */

/**
 * @swagger
 * /api/addresses:
 *   get:
 *     tags:
 *       - Addresses
 *     summary: Get all addresses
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
 *           example: createdAt,-title
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *       - in: query
 *         name: populate
 *         schema:
 *           type: string
 *           example: userId
 *     responses:
 *       200:
 *         description: List of addresses
 *
 *   post:
 *     tags:
 *       - Addresses
 *     summary: Create new address
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAddress'
 *     responses:
 *       201:
 *         description: Address created successfully
 */

/**
 * @swagger
 * /api/addresses/{id}:
 *   get:
 *     tags:
 *       - Addresses
 *     summary: Get address by id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address found
 *
 *   patch:
 *     tags:
 *       - Addresses
 *     summary: Update address
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateAddress'
 *     responses:
 *       200:
 *         description: Address updated successfully
 *
 *   delete:
 *     tags:
 *       - Addresses
 *     summary: Delete address
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         required: true
 *         name: id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address deleted successfully
 *       401:
 *         description: Permission denied
 *       404:
 *         description: Address not found
 */