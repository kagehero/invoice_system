import express from 'express';
import * as vendor from '../controllers/vendorController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();
router.use(protect);

router.get('/', requireRole('admin', 'vendor', 'site_staff', 'site_director', 'executive', 'accounting'), vendor.list);
router.get('/:id', vendor.getOne);
router.post('/', requireRole('admin'), vendor.create);
router.patch('/:id', vendor.update);

export default router;
