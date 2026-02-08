import express from 'express';
import * as site from '../controllers/siteController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();
router.use(protect);

router.get('/', requireRole('admin', 'site_staff', 'site_director', 'executive', 'accounting'), site.list);
router.get('/:id', site.getOne);
router.get('/:id/projects', site.listProjects);
router.post('/', requireRole('admin'), site.create);
router.patch('/:id', requireRole('admin'), site.update);

export default router;
