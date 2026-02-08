import crypto from 'crypto';
import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import { signToken, sendTokenCookie } from '../utils/jwt.js';
import { validationResult } from 'express-validator';

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { email, password, name, role, companyName, vendorId, siteIds } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'このメールは既に登録されています' });

    let finalVendorId = vendorId;
    if (role === 'vendor' && companyName) {
      const vendor = await Vendor.create({
        companyName,
        companyNameKana: req.body.companyNameKana,
        postalCode: req.body.postalCode,
        address: req.body.address,
        tel: req.body.tel,
        fax: req.body.fax,
        representativeName: req.body.representativeName,
        bankName: req.body.bankName,
        bankBranch: req.body.bankBranch,
        accountType: req.body.accountType,
        accountNumber: req.body.accountNumber,
        accountHolder: req.body.accountHolder,
      });
      finalVendorId = vendor._id;
    }

    const user = await User.create({
      email,
      password,
      name,
      role: role || 'vendor',
      vendorId: finalVendorId,
      siteIds: siteIds || [],
    });

    const token = signToken(user._id);
    sendTokenCookie(res, token);
    const u = await User.findById(user._id).select('-password').populate('vendorId');
    res.status(201).json({ success: true, user: u, token });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password').populate('vendorId');
    if (!user) return res.status(401).json({ success: false, message: 'メールまたはパスワードが正しくありません' });
    if (!user.isActive) return res.status(401).json({ success: false, message: 'アカウントが無効です' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ success: false, message: 'メールまたはパスワードが正しくありません' });

    const token = signToken(user._id);
    sendTokenCookie(res, token);
    user.password = undefined;
    res.json({ success: true, user, token });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res.cookie('token', '', { maxAge: 0 });
  res.json({ success: true });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password').populate('vendorId').populate('siteIds');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name }, { new: true })
      .select('-password')
      .populate('vendorId');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(400).json({ success: false, message: '現在のパスワードが正しくありません' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const requestPasswordReset = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: true, message: '該当する場合、メールを送信します' });
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 3600000);
    await user.save({ validateBeforeSave: false });
    // TODO: send email with link containing token
    res.json({ success: true, message: '該当する場合、メールを送信します', resetToken: process.env.NODE_ENV === 'development' ? token : undefined });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({ resetPasswordToken: token })
      .select('+resetPasswordToken +resetPasswordExpires +password');
    if (!user || (user.resetPasswordExpires && user.resetPasswordExpires < new Date())) {
      return res.status(400).json({ success: false, message: 'トークンが無効または期限切れです' });
    }
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
