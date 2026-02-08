import { body } from 'express-validator';
import express from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('有効なメールを入力してください'),
    body('password').isLength({ min: 6 }).withMessage('パスワードは6文字以上'),
    body('name').trim().notEmpty().withMessage('名前を入力してください'),
  ],
  auth.register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty().withMessage('パスワードを入力してください'),
  ],
  auth.login
);

router.post('/logout', auth.logout);
router.get('/me', protect, auth.getMe);
router.patch('/me', protect, auth.updateProfile);
router.post('/change-password', protect, auth.changePassword);
router.post('/forgot-password', body('email').isEmail().normalizeEmail(), auth.requestPasswordReset);
router.post('/reset-password', body('token').notEmpty(), body('newPassword').isLength({ min: 6 }), auth.resetPassword);

export default router;
