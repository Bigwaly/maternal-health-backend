
import express from "express";

import {
  createConversation,
  getMyConversations,
  getConversationMessages,
  sendMessage,
  markMessagesAsRead
} from "./messaging.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

const messagingUsers = ["MOTHER", "HEALTH_WORKER"];

/**
 * @swagger
 * tags:
 *   name: Messaging
 *   description: Private messaging between mothers and healthcare workers
 */

// All messaging routes require authentication
router.use(authenticateUser);

/**
 * @swagger
 * /api/v1/messages/conversations:
 *   post:
 *     summary: Create or retrieve a conversation
 *     description: Allows a mother and an existing healthcare worker to create or retrieve their private conversation. The pair must have an existing appointment relationship.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               healthcareWorkerId:
 *                 type: string
 *                 description: Required when the logged-in user is a mother
 *               motherId:
 *                 type: string
 *                 description: Required when the logged-in user is a healthcare worker
 *           examples:
 *             mother:
 *               summary: Mother starts a conversation
 *               value:
 *                 healthcareWorkerId: "65f123456789abcdef123456"
 *             healthcareWorker:
 *               summary: Healthcare worker starts a conversation
 *               value:
 *                 motherId: "65f987654321abcdef654321"
 *     responses:
 *       200:
 *         description: Conversation retrieved or created successfully
 *       400:
 *         description: Invalid participant ID
 *       403:
 *         description: User is not authorised or has no existing appointment relationship
 *       404:
 *         description: Mother or healthcare worker not found
 *       500:
 *         description: Server error
 */
router.post(
  "/conversations",
  authorizeRoles(...messagingUsers),
  createConversation
);

/**
 * @swagger
 * /api/v1/messages/conversations:
 *   get:
 *     summary: Get my conversations
 *     description: Retrieves all conversations belonging to the authenticated mother or healthcare worker.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Conversations retrieved successfully
 *       403:
 *         description: User is not authorised
 *       500:
 *         description: Server error
 */
router.get(
  "/conversations",
  authorizeRoles(...messagingUsers),
  getMyConversations
);

/**
 * @swagger
 * /api/v1/messages/conversations/{id}:
 *   get:
 *     summary: Get conversation messages
 *     description: Retrieves messages in a conversation, provided the authenticated user is one of its participants.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Conversation ID
 *     responses:
 *       200:
 *         description: Messages retrieved successfully
 *       400:
 *         description: Invalid conversation ID
 *       404:
 *         description: Conversation not found
 *       500:
 *         description: Server error
 */
router.get(
  "/conversations/:id",
  authorizeRoles(...messagingUsers),
  getConversationMessages
);

/**
 * @swagger
 * /api/v1/messages/conversations/{id}/messages:
 *   post:
 *     summary: Send a message
 *     description: Sends a text message in a conversation where the authenticated user is a participant.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Conversation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - body
 *             properties:
 *               body:
 *                 type: string
 *                 maxLength: 5000
 *           example:
 *             body: "Good morning. I would like to ask about my next antenatal visit."
 *     responses:
 *       201:
 *         description: Message sent successfully
 *       400:
 *         description: Invalid conversation ID or message body
 *       404:
 *         description: Conversation not found
 *       500:
 *         description: Server error
 */
router.post(
  "/conversations/:id/messages",
  authorizeRoles(...messagingUsers),
  sendMessage
);

/**
 * @swagger
 * /api/v1/messages/conversations/{id}/read:
 *   patch:
 *     summary: Mark messages as read
 *     description: Marks all unread messages sent by the other participant as read.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Conversation ID
 *     responses:
 *       200:
 *         description: Messages marked as read successfully
 *       400:
 *         description: Invalid conversation ID
 *       404:
 *         description: Conversation not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/conversations/:id/read",
  authorizeRoles(...messagingUsers),
  markMessagesAsRead
);

export default router;
