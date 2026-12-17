/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: User Management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - phoneNumber
 *       properties:
 *         _id:
 *           type: string
 *           example: 6867c8f5a8c7c7f52f1c2c11
 *         phoneNumber:
 *           type: string
 *           example: "+989121234567"
 *         fullName:
 *           type: string
 *           example: "Ali Reza Aghaee"
 *         role:
 *           type: string
 *           enum:
 *             - user
 *             - admin
 *             - superAdmin
 *         isActive:
 *           type: boolean
 *           example: true
 *         birthDate:
 *           type: string
 *           format: date
 *           example: "1998-01-20"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     UpdateUser:
 *       type: object
 *       properties:
 *         fullName:
 *           type: string
 *           example: "Ali Reza"
 *         birthDate:
 *           type: string
 *           format: date
 *           example: "1998-01-20"
 *         role:
 *           type: string
 *           enum:
 *             - user
 *             - admin
 *             - superAdmin
 *
 *     ChangePassword:
 *       type: object
 *       required:
 *         - newPassword
 *       properties:
 *         oldPassword:
 *           type: string
 *           example: "OldPassword123"
 *         newPassword:
 *           type: string
 *           example: "NewPassword123"
 *
 *     ChangePhone:
 *       type: object
 *       required:
 *         - newPhoneNumber
 *         - code
 *       properties:
 *         newPhoneNumber:
 *           type: string
 *           example: "+989121111111"
 *         code:
 *           type: string
 *           example: "12345"
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get all users
 *     security:
 *       - bearerAuth: []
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
 *         description: Users fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get user by id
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
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *
 *   patch:
 *     tags:
 *       - Users
 *     summary: Update user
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
 *             $ref: '#/components/schemas/UpdateUser'
 *     responses:
 *       200:
 *         description: User updated successfully
 */

/**
 * @swagger
 * /api/users/change-password:
 *   patch:
 *     tags:
 *       - Users
 *     summary: Change password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePassword'
 *     responses:
 *       200:
 *         description: Password changed successfully
 */

/**
 * @swagger
 * /api/users/change-phone:
 *   patch:
 *     tags:
 *       - Users
 *     summary: Change phone number
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePhone'
 *     responses:
 *       200:
 *         description: Phone number changed successfully
 */

/**
 * @swagger
 * /api/users/active/{id}:
 *   patch:
 *     tags:
 *       - Users
 *     summary: Activate or deactivate user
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
 *         description: User status updated successfully
 */