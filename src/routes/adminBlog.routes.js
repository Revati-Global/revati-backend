import { Router } from 'express';
import {
    listBlogCategories,
    getBlogCategory,
    createBlogCategory,
    updateBlogCategory,
    deleteBlogCategory,
    listBlogs,
    getBlog,
    createBlog,
    updateBlog,
    toggleBlogStatus,
    deleteBlog
} from '../controllers/adminBlog.controller.js';
import { adminAuthMiddleware, authorizeRoles } from '../middleware/adminAuth.js';

const router = Router();

// Protect all admin blog operations with JWT Bearer auth & editor+ role
router.use(adminAuthMiddleware, authorizeRoles('super admin', 'admin', 'editor'));

// Blog Categories Routes
router.get('/categories', listBlogCategories);
router.get('/categories/:id', getBlogCategory);
router.post('/categories', createBlogCategory);
router.put('/categories/:id', updateBlogCategory);
router.delete('/categories/:id', deleteBlogCategory);

// Blogs / Articles Routes
router.get('/', listBlogs);
router.get('/:id', getBlog);
router.post('/', createBlog);
router.put('/:id', updateBlog);
router.patch('/:id/status', toggleBlogStatus);
router.delete('/:id', deleteBlog);

export default router;
