import Site from '../models/Site.js';
import Project from '../models/Project.js';

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, isActive } = req.query;
    const q = {};
    if (isActive !== undefined) q.isActive = isActive === 'true';
    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 50);
    const [items, total] = await Promise.all([
      Site.find(q).sort({ name: 1 }).skip(skip).limit(Math.min(100, parseInt(limit) || 50)).lean(),
      Site.countDocuments(q),
    ]);
    res.json({ success: true, data: items, total, page: parseInt(page), limit: parseInt(limit) || 50 });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const site = await Site.findById(req.params.id);
    if (!site) return res.status(404).json({ success: false, message: '現場が見つかりません' });
    res.json({ success: true, data: site });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const site = await Site.create(req.body);
    res.status(201).json({ success: true, data: site });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const site = await Site.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!site) return res.status(404).json({ success: false, message: '現場が見つかりません' });
    res.json({ success: true, data: site });
  } catch (err) {
    next(err);
  }
};

export const listProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ siteId: req.params.id, isActive: true }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
};
