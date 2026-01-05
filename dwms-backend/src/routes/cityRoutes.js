const express = require("express");
const {
  getDashboard,
  getSubCities,
  getSubCitySummary,
  getResourceRequests,
  updateResourceRequest,
  getPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
} = require("../controllers/cityController");
const authenticate = require("../Middleware/authMiddleware");
const authorize = require("../Middleware/roleMiddleware");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: City Management
 *   description: City-level administration endpoints
 */

/**
 * @swagger
 * /city/dashboard:
 *   get:
 *     summary: Get city admin dashboard data
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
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
 *                     total_waste_collected_kg:
 *                       type: integer
 *                       example: 98450
 *                     subcities_with_delays:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           subcity_id:
 *                             type: integer
 *                             example: 3
 *                           delay_days:
 *                             type: integer
 *                             example: 2
 *                     resource_shortage_alerts:
 *                       type: integer
 *                       example: 1
 *                     trend:
 *                       type: object
 *                       properties:
 *                         weekly_avg_kg:
 *                           type: integer
 *                           example: 92000
 *                         monthly_avg_kg:
 *                           type: integer
 *                           example: 385000
 *       401:
 *         description: Unauthorized
 */
router.get("/dashboard", authenticate, authorize("City-Admin", "Admin"), getDashboard);

/**
 * @swagger
 * /city/subcities:
 *   get:
 *     summary: Get overview of all sub-cities
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sub-cities overview retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       subcity_id:
 *                         type: integer
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: "Sub City A"
 *                       kebele_count:
 *                         type: integer
 *                         example: 7
 *                       pending_collections:
 *                         type: integer
 *                         example: 2
 *                       resource_utilization_percent:
 *                         type: integer
 *                         example: 78
 *       401:
 *         description: Unauthorized
 */
router.get("/subcities", authenticate, authorize("City-Admin", "Admin"), getSubCities);

/**
 * @swagger
 * /city/subcity/{id}/summary:
 *   get:
 *     summary: Get detailed summary of a specific sub-city
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Sub-city name
 *     responses:
 *       200:
 *         description: Sub-city summary retrieved successfully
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
 *                     sub_city:
 *                       type: string
 *                     statistics:
 *                       type: object
 *                       properties:
 *                         total_kebeles:
 *                           type: integer
 *                         total_associations:
 *                           type: integer
 *                         total_citizens:
 *                           type: integer
 *                         total_waste_requests:
 *                           type: integer
 *                         completed_requests:
 *                           type: integer
 *                         pending_waste_requests:
 *                           type: integer
 *                         avg_fill_level:
 *                           type: number
 *                     kebeles:
 *                       type: array
 *                       items:
 *                         type: object
 *                     associations:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                           assigned_kebeles:
 *                             type: integer
 *                           completed_last_week:
 *                             type: integer
 *                           pending_requests:
 *                             type: integer
 *                           performance_status:
 *                             type: string
 *                             enum: [Active, Inactive]
 *                     citizen_requests_aggregate:
 *                       type: array
 *                       items:
 *                         type: object
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Sub-city not found
 */
router.get("/subcity/:id/summary", authenticate, authorize("City-Admin", "Admin"), getSubCitySummary);

/**
 * @swagger
 * /city/resource-requests:
 *   get:
 *     summary: Get resource requests from sub-cities
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, Approved, Rejected, In-Progress, Completed]
 *         description: Filter by status
 *       - in: query
 *         name: sub_city
 *         schema:
 *           type: string
 *         description: Filter by sub-city name
 *     responses:
 *       200:
 *         description: Resource requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       sub_city:
 *                         type: string
 *                       request_type:
 *                         type: string
 *                       resource_category:
 *                         type: string
 *                       description:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       priority:
 *                         type: string
 *                       status:
 *                         type: string
 *                       city_admin_response:
 *                         type: string
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       requested_by:
 *                         type: string
 *                 count:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 */
router.get("/resource-requests", authenticate, authorize("City-Admin", "Admin"), getResourceRequests);

/**
 * @swagger
 * /city/resource-requests/{id}:
 *   patch:
 *     summary: Update resource request status (approve/reject)
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Resource request ID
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
 *                 enum: [Pending, Approved, Rejected, In-Progress, Completed]
 *                 example: "Approved"
 *               city_admin_response:
 *                 type: string
 *                 example: "Request approved. Resources will be allocated within 2 days."
 *     responses:
 *       200:
 *         description: Resource request updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Resource request not found
 */
router.patch("/resource-requests/:id", authenticate, authorize("City-Admin", "Admin"), updateResourceRequest);

/**
 * @swagger
 * /city/policies:
 *   get:
 *     summary: Get all policies
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Active, Inactive]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: Policies retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       title:
 *                         type: string
 *                       category:
 *                         type: string
 *                       description:
 *                         type: string
 *                       effective_date:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       created_by_name:
 *                         type: string
 *                 count:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 */
router.get("/policies", authenticate, authorize("City-Admin", "Admin"), getPolicies);

/**
 * @swagger
 * /city/policies:
 *   post:
 *     summary: Create a new policy
 *     tags: [City Management]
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
 *                 example: "Waste Collection Schedule Policy"
 *               category:
 *                 type: string
 *                 example: "Collection"
 *               description:
 *                 type: string
 *                 example: "All waste must be collected within 24 hours of request"
 *               effective_date:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-01"
 *               status:
 *                 type: string
 *                 enum: [Active, Inactive]
 *                 example: "Active"
 *     responses:
 *       201:
 *         description: Policy created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post("/policies", authenticate, authorize("City-Admin", "Admin"), createPolicy);

/**
 * @swagger
 * /city/policies/{id}:
 *   patch:
 *     summary: Update a policy
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Policy ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *               effective_date:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [Active, Inactive]
 *     responses:
 *       200:
 *         description: Policy updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Policy not found
 */
router.patch("/policies/:id", authenticate, authorize("City-Admin", "Admin"), updatePolicy);

/**
 * @swagger
 * /city/policies/{id}:
 *   delete:
 *     summary: Delete a policy
 *     tags: [City Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Policy ID
 *     responses:
 *       200:
 *         description: Policy deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Policy not found
 */
router.delete("/policies/:id", authenticate, authorize("City-Admin", "Admin"), deletePolicy);

module.exports = router;

