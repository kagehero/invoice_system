import Vendor from '../models/Vendor.js';
import User from '../models/User.js';
import { validationResult } from 'express-validator';

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    const q = {};
    if (req.user.role === 'vendor') q._id = req.user.vendorId;
    else {
      if (search) q.$or = [{ companyName: new RegExp(search, 'i') }, { companyNameKana: new RegExp(search, 'i') }];
      if (isActive !== undefined) q.isActive = isActive === 'true';
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 20);
    const [items, total] = await Promise.all([
      Vendor.find(q).sort({ companyName: 1 }).skip(skip).limit(Math.min(100, parseInt(limit) || 20)).lean(),
      Vendor.countDocuments(q),
    ]);
    res.json({ success: true, data: items, total, page: parseInt(page), limit: parseInt(limit) || 20 });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: '協力業者が見つかりません' });
    if (req.user.role === 'vendor' && String(req.user.vendorId) !== String(vendor._id)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    res.json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const vendor = await Vendor.create(req.body);
    res.status(201).json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: '協力業者が見つかりません' });
    if (req.user.role === 'vendor' && String(req.user.vendorId) !== String(vendor._id)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    Object.assign(vendor, req.body);
    await vendor.save();
    res.json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
};
