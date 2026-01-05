const express = require("express");
const {
  createRequest,
  listRequests,
  updateStatus,
} = require("../controllers/wasteController");

const authenticate = require("../Middleware/authMiddleware");
const authorize = require("../Middleware/roleMiddleware");
const upload = require("../Middleware/upload");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Waste Requests
 *   description: Waste collection request management
 */

/**
 * @swagger
 * /waste/create:
 *   post:
 *     summary: Create new waste pickup request (Citizen only)
 *     tags: [Waste Requests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - waste_type
 *               - address
 *               - national_id_image
 *             properties:
 *               waste_type:
 *                 type: string
 *                 example: Household Waste
 *               description:
 *                 type: string
 *                 example: 5 bags of mixed household garbage
 *               address:
 *                 type: string
 *                 example: Bahir Dar, Belay Zeleke street
 *               national_id_image:
 *                 type: string
 *                 format: binary
 *                 description: Image file of the national ID
 *     responses:
 *       201:
 *         description: Waste request submitted successfully
 *       400:
 *         description: Waste type, address & national ID image required
 *       401:
 *         description: Unauthorized (Missing or invalid token)
 */
router.post("/create", authenticate, authorize("Citizen"),upload.single("national_id_image"),createRequest);

/**
 * @swagger
 * /waste/list:
 *   get:
 *     summary: List all waste pickup requests (Citizen sees own, Sub-City Admin, City-Admin and Admin see all)
 *     tags: [Waste Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of waste requests retrieved
 *       401:
 *         description: Unauthorized
 */
router.get("/list", authenticate, authorize("Citizen", "Sub-City Admin", "City-Admin", "Admin", "Association leader"), listRequests);

/**
 * @swagger
 * /waste/update-status/{id}:
 *   patch:
 *     summary: Update waste request status (Sub-City Admin, City-Admin or Admin only)
 *     tags: [Waste Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Request ID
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
 *                 example: Approved
 *                 enum: [Pending, Approved, In-Progress, Completed, Rejected]
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       400:
 *         description: Invalid status
 *       403:
 *         description: Forbidden (Only Sub-City Admin, City-Admin or Admin can update)
 *       404:
 *         description: Request not found
 */
router.patch(
  "/update-status/:id",
  authenticate,
  authorize("Sub-City Admin", "City-Admin", "Admin"),
  updateStatus
);

module.exports = router;