import { body } from 'express-validator';
import express from 'express';
import * as user from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();
router.use(protect);
router.use(requireRole('admin'));

router.get('/', user.list);
router.get('/:id', user.getOne);
router.post(
  '/',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().notEmpty(),
    body('role').isIn(['admin', 'vendor', 'site_staff', 'site_director', 'executive', 'accounting']),
  ],
  user.create
);
router.patch('/:id', user.update);

export default router;
