import { Router } from 'express';
import {
    listSubscribers,
    exportSubscribersCsv,
    deleteSubscriber
} from '../controllers/adminSubscriber.controller.js';
import { adminAuthMiddleware, authorizeRoles } from '../middleware/adminAuth.js';

const router = Router();

// Protect all admin subscriber operations with JWT Bearer auth & sales+ role
router.use(adminAuthMiddleware, authorizeRoles('super admin', 'admin', 'sales'));

router.get('/', listSubscribers);
router.get('/export', exportSubscribersCsv);
router.delete('/:id', deleteSubscriber);

export default router;
