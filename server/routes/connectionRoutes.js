import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import {
  followUser,
  getUserFollowers,
  getUserFollowing,
  joinOrganization,
  getOrgMembers,
  getUserOrganizations,
  checkConnectionStatus,
  getConnectionSuggestions
} from '../controllers/connectionController.js';

const router = express.Router();

// User-to-User Connections
router.post('/follow/:userId', verifyToken, followUser);
router.get('/followers/:userId', verifyToken, getUserFollowers);
router.get('/following/:userId', verifyToken, getUserFollowing);
router.get('/suggestions', verifyToken, getConnectionSuggestions);

// User-to-Organization Connections
router.post('/join/:orgId', verifyToken, joinOrganization);
router.get('/org/:orgId/members', verifyToken, getOrgMembers);
router.get('/user/:userId/organizations', verifyToken, getUserOrganizations);

// Check Connection Status
router.get('/status/:type/:targetId', verifyToken, checkConnectionStatus);

export default router;