import { body } from 'express-validator';
import express from 'express';
import * as invoice from '../controllers/invoiceController.js';
import * as attachment from '../controllers/attachmentController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();
router.use(protect);

router.get('/', invoice.list);
router.get('/:id', invoice.getOne);
router.post(
  '/',
  [
    body('projectId').notEmpty().withMessage('工事を選択してください'),
    body('invoiceType').isIn(['progress', 'labor', 'material']).withMessage('請求種別を選択してください'),
    body('periodYear').isInt({ min: 2020, max: 2100 }).withMessage('対象年を入力してください'),
    body('periodMonth').isInt({ min: 1, max: 12 }).withMessage('対象月を入力してください'),
  ],
  invoice.create
);
router.patch('/:id', invoice.update);
router.post('/:id/submit', invoice.submit);
router.post('/:id/approve', requireRole('site_staff', 'site_director', 'executive', 'accounting'), invoice.approve);
router.post('/:id/reject', requireRole('site_staff', 'site_director', 'executive', 'accounting'), invoice.reject);

router.post('/:invoiceId/attachments', upload.single('file'), attachment.add);
router.get('/:invoiceId/attachments', attachment.list);
router.delete('/:invoiceId/attachments/:attId', attachment.remove);

export default router;
