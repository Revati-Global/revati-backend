import { Router } from 'express';
import {
    listFeatures,
    getFeature,
    createFeature,
    updateFeature,
    toggleFeatureStatus,
    deleteFeature
} from '../controllers/adminFeature.controller.js';
import { adminAuthMiddleware, authorizeRoles } from '../middleware/adminAuth.js';

const router = Router();

// Protect all admin feature operations with JWT Bearer auth & editor+ role
router.use(adminAuthMiddleware, authorizeRoles('super admin', 'admin', 'editor'));

router.get('/', listFeatures);
router.get('/:id', getFeature);
router.post('/', createFeature);
router.put('/:id', updateFeature);
router.patch('/:id/status', toggleFeatureStatus);
router.delete('/:id', deleteFeature);

export default router;
