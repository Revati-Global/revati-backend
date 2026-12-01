import { Router } from 'express';
import {
    listBanners,
    getBanner,
    createBanner,
    updateBanner,
    toggleBannerStatus,
    deleteBanner
} from '../controllers/adminBanner.controller.js';
import { adminAuthMiddleware, authorizeRoles } from '../middleware/adminAuth.js';

const router = Router();

// Protect all admin banner operations with JWT Bearer auth & editor+ role
router.use(adminAuthMiddleware, authorizeRoles('super admin', 'admin', 'editor'));

router.get('/', listBanners);
router.get('/:id', getBanner);
router.post('/', createBanner);
router.put('/:id', updateBanner);
router.patch('/:id/status', toggleBannerStatus);
router.delete('/:id', deleteBanner);

export default router;
