import express from 'express';
import authRoutes from './authRoutes.js';
import vendorRoutes from './vendorRoutes.js';
import siteRoutes from './siteRoutes.js';
import projectRoutes from './projectRoutes.js';
import invoiceRoutes from './invoiceRoutes.js';
import accountingRoutes from './accountingRoutes.js';
import userRoutes from './userRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/vendors', vendorRoutes);
router.use('/sites', siteRoutes);
router.use('/projects', projectRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/accounting', accountingRoutes);
router.use('/users', userRoutes);

router.get('/health', (req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));

export default router;
