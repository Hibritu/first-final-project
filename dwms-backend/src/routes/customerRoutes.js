const express = require("express");
const { getProfile, sendRequest } = require("../controllers/customerController");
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
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     full_name:
 *                       type: string
 *                       example: "Abel Tesfaye"
 *                     phone:
 *                       type: string
 *                       example: "0912345678"
 *                     kebele_name:
 *                       type: string
 *                       example: "Kebele 05"
 *                     last_collection_date:
 *                       type: string
 *                       format: date
 *                       example: "2025-09-09"
 *                     kebele_fill_level_percent:
 *                       type: integer
 *                       example: 91
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get("/profile", authenticate, authorize("Citizen"), getProfile);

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
 *             properties:
 *               request_type:
 *                 type: string
 *                 example: "OVERFLOW"
 *                 description: Type of request (e.g., OVERFLOW, MISSING_COLLECTION, etc.)
 *               message:
 *                 type: string
 *                 example: "Waste bin is full and spilling"
 *     responses:
 *       201:
 *         description: Request submitted successfully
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
 *                   example: "Request submitted successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     request_id:
 *                       type: integer
 *       400:
 *         description: Bad request - missing required fields
 *       401:
 *         description: Unauthorized
 */
router.post("/requests", authenticate, authorize("Citizen"), sendRequest);

module.exports = router;

