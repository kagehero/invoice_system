import Project from '../models/Project.js';
import Site from '../models/Site.js';

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, siteId, isActive } = req.query;
    const q = {};
    if (siteId) q.siteId = siteId;
    if (isActive !== undefined) q.isActive = isActive === 'true';
    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 50);
    const [items, total] = await Promise.all([
      Project.find(q).populate('siteId', 'name address').sort({ name: 1 }).skip(skip).limit(Math.min(100, parseInt(limit) || 50)).lean(),
      Project.countDocuments(q),
    ]);
    res.json({ success: true, data: items, total, page: parseInt(page), limit: parseInt(limit) || 50 });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('siteId');
    if (!project) return res.status(404).json({ success: false, message: '工事が見つかりません' });
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const project = await Project.create(req.body);
    const populated = await Project.findById(project._id).populate('siteId');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('siteId');
    if (!project) return res.status(404).json({ success: false, message: '工事が見つかりません' });
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};
