export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: '認証が必要です' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'この操作を行う権限がありません' });
  }
  next();
};

export const requireVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return next();
  if (!req.user.vendorId) return res.status(403).json({ success: false, message: '協力業者が紐付いていません' });
  req.vendorId = req.user.vendorId;
  next();
};
