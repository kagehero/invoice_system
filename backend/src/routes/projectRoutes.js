import express from 'express';
import * as project from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();
router.use(protect);

router.get('/', project.list);
router.get('/:id', project.getOne);
router.post('/', requireRole('admin'), project.create);
router.patch('/:id', requireRole('admin'), project.update);

export default router;
