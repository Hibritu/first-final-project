const express = require("express");
const { getProfile, sendRequest, getWasteRequests, editProfile } = require("../controllers/customerController");
const authenticate = require("../Middleware/authMiddleware");
const authorize = require("../Middleware/roleMiddleware");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Customer
 *   description: Customer profile and request management
 */

/**
 * @swagger
 * /customer/profile:
 *   get:
 *     summary: Get customer profile information
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         full_name:
 *                           type: string
 *                           example: "Abel Tesfaye"
 *                         phone:
 *                           type: string
 *                           example: "0912345678"
 *                         kebele_name:
 *                           type: string
 *                           example: "Kebele 05"
 *                         last_collection_date:
 *                           type: string
 *                           format: date
 *                           example: "2025-09-09"
 *                         kebele_fill_level_percent:
 *                           type: integer
 *                           example: 91
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/profile", authenticate, authorize("CITIZEN"), getProfile);

/**
 * @swagger
 * /customer/requests:
 *   post:
 *     summary: Send a customer request
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - request_type
 *               - message
 *             properties:
 *               request_type:
 *                 type: string
 *                 example: "Overflow"
 *               message:
 *                 type: string
 *                 example: "Garbage bin is full in my area"
 *     responses:
 *       201:
 *         description: Request sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       400:
 *         description: Bad request - missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/requests", authenticate, authorize("CITIZEN"), sendRequest);

/**
 * @swagger
 * /customer/requests:
 *   get:
 *     summary: Get all requests for the authenticated customer
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/CustomerRequest'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/requests", authenticate, authorize("CITIZEN", "CITY_ADMIN"), getWasteRequests);

/**
 * @swagger
 * /customer/profile:
 *   put:
 *     summary: Edit customer profile (name and phone)
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Full name
 *                 example: "John Doe"
 *               phone:
 *                 type: string
 *                 description: Phone number
 *                 example: "+251911000001"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put("/profile", authenticate, authorize("CITIZEN"), editProfile);

module.exports = router;

