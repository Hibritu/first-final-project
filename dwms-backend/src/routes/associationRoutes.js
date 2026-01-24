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
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         association_name:
 *                           type: string
 *                           example: "Green Cleaners"
 *                         assigned_kebeles:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               kebele_id:
 *                                 type: integer
 *                                 example: 5
 *                               kebele_name:
 *                                 type: string
 *                                 example: "Kebele 05"
 *                               current_status:
 *                                 type: string
 *                                 example: "PRIORITY"
 *                         tasks_today:
 *                           type: integer
 *                           example: 3
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Association not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/profile", authenticate, authorize("ASSOCIATION_LEADER"), getProfile);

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
 *                 example: "Collection Schedule"
 *               message:
 *                 type: string
 *                 example: "Waste collection tomorrow at 8 AM"
 *               target_audience:
 *                 type: string
 *                 enum: ["ALL", "CITIZENS", "KEBELE"]
 *                 example: "ALL"
 *               kebele_id:
 *                 type: integer
 *                 example: 1
 *                 description: Required if target_audience is KEBELE
 *     responses:
 *       201:
 *         description: Notification sent successfully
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
 *                         notification_id:
 *                           type: integer
 *                           example: 1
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
 *       403:
 *         description: Association not approved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/send-notification", authenticate, authorize("ASSOCIATION_LEADER"), sendNotification);

module.exports = router;

