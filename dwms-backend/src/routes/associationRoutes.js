const express = require("express");
const { getProfile, sendNotification } = require("../controllers/associationController");
const authenticate = require("../Middleware/authMiddleware");
const authorize = require("../Middleware/roleMiddleware");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Association
 *   description: Association profile and notification management
 */

/**
 * @swagger
 * /association/profile:
 *   get:
 *     summary: Get association profile information
 *     tags: [Association]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Association profile retrieved successfully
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
 *                     association_name:
 *                       type: string
 *                       example: "Green Cleaners"
 *                     assigned_kebeles:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           kebele_id:
 *                             type: integer
 *                             example: 5
 *                           kebele_name:
 *                             type: string
 *                             example: "Kebele 05"
 *                           current_status:
 *                             type: string
 *                             example: "PRIORITY"
 *                     tasks_today:
 *                       type: integer
 *                       example: 3
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Association not found
 */
router.get("/profile", authenticate, authorize("Association leader"), getProfile);

/**
 * @swagger
 * /association/send-notification:
 *   post:
 *     summary: Send a notification
 *     tags: [Association]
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
 *               - message
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Collection Schedule Update"
 *               message:
 *                 type: string
 *                 example: "Collection will be delayed by 2 hours today"
 *               target_audience:
 *                 type: string
 *                 example: "ALL"
 *                 description: Target audience (ALL, SPECIFIC_KEBELE)
 *               kebele_id:
 *                 type: integer
 *                 example: 5
 *                 description: Required if target_audience is SPECIFIC_KEBELE
 *     responses:
 *       201:
 *         description: Notification sent successfully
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
 *                   example: "Notification sent successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     notification_id:
 *                       type: integer
 *       400:
 *         description: Bad request - missing required fields
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Association not found
 */
router.post("/send-notification", authenticate, authorize("Association leader"), sendNotification);

module.exports = router;

