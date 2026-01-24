const express = require("express");
const router = express.Router();
const authenticate = require("../Middleware/authMiddleware");
const authorize = require("../Middleware/roleMiddleware");
const {
  getPendingAssociationLeaders,
  approveAssociationLeader,
  rejectAssociationLeader,
  getAllAssociationLeaders,
} = require("../controllers/adminController");

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin management endpoints
 */

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Admin dashboard
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Welcome message
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/dashboard",
  authenticate,
  authorize("Admin", "CITY_ADMIN"),
  (req, res) => {
    res.json({ message: "Welcome Admin" });
  }
);

/**
 * @swagger
 * /admin/association-leaders/pending:
 *   get:
 *     summary: Get pending Association leaders awaiting approval
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending Association leaders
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
 *                         $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/association-leaders/pending",
  authenticate,
  authorize("Admin", "CITY_ADMIN"),
  getPendingAssociationLeaders
);

/**
 * @swagger
 * /admin/association-leaders:
 *   get:
 *     summary: Get all Association leaders (with optional status filter)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [approved, pending]
 *         description: Filter by approval status
 *     responses:
 *       200:
 *         description: List of Association leaders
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
 *                         $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/association-leaders",
  authenticate,
  authorize("Admin", "CITY_ADMIN"),
  getAllAssociationLeaders
);

/**
 * @swagger
 * /admin/association-leaders/approve:
 *   post:
 *     summary: Approve Association leader and optionally create association
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - leader_id
 *             properties:
 *               leader_id:
 *                 type: integer
 *                 example: 5
 *               association_name:
 *                 type: string
 *                 example: "Green Cleaners Association"
 *               sub_city:
 *                 type: string
 *                 example: "Sub City A"
 *               kebele_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Association leader approved successfully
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
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Association leader not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/association-leaders/approve",
  authenticate,
  authorize("Admin", "CITY_ADMIN"),
  approveAssociationLeader
);

/**
 * @swagger
 * /admin/association-leaders/reject:
 *   post:
 *     summary: Reject Association leader
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - leader_id
 *             properties:
 *               leader_id:
 *                 type: integer
 *                 example: 5
 *               reason:
 *                 type: string
 *                 example: "Documentation incomplete"
 *     responses:
 *       200:
 *         description: Association leader rejected successfully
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
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Association leader not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/association-leaders/reject",
  authenticate,
  authorize("Admin", "CITY_ADMIN"),
  rejectAssociationLeader
);

module.exports = router;
