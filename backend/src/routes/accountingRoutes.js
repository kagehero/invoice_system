import express from 'express';
import * as accounting from '../controllers/accountingController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();
router.use(protect);
router.use(requireRole('admin', 'accounting', 'executive'));

router.get('/aggregation', accounting.aggregation);
router.get('/export/excel', accounting.exportExcel);
router.get('/export/csv', accounting.exportCsv);

export default router;
