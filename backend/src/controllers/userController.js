import User from '../models/User.js';
import { validationResult } from 'express-validator';

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, isActive } = req.query;
    const q = {};
    if (role) q.role = role;
    if (isActive !== undefined) q.isActive = isActive === 'true';
    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 20);
    const [items, total] = await Promise.all([
      User.find(q).select('-password').populate('vendorId', 'companyName').populate('siteIds', 'name').sort({ createdAt: -1 }).skip(skip).limit(Math.min(100, parseInt(limit) || 20)).lean(),
      User.countDocuments(q),
    ]);
    res.json({ success: true, data: items, total, page: parseInt(page), limit: parseInt(limit) || 20 });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('vendorId').populate('siteIds');
    if (!user) return res.status(404).json({ success: false, message: 'ユーザーが見つかりません' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const existing = await User.findOne({ email: req.body.email });
    if (existing) return res.status(400).json({ success: false, message: 'このメールは既に登録されています' });
    const user = await User.create(req.body);
    const u = await User.findById(user._id).select('-password').populate('vendorId').populate('siteIds');
    res.status(201).json({ success: true, data: u });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'ユーザーが見つかりません' });
    const { password, email, ...rest } = req.body;
    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ success: false, message: 'このメールは既に使用されています' });
      user.email = email;
    }
    Object.assign(user, rest);
    if (password) user.password = password;
    await user.save();
    const u = await User.findById(user._id).select('-password').populate('vendorId').populate('siteIds');
    res.json({ success: true, data: u });
  } catch (err) {
    next(err);
  }
};
