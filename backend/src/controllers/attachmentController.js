import Attachment from '../models/Attachment.js';
import Invoice from '../models/Invoice.js';
import path from 'path';
import fs from 'fs/promises';

export const add = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'ファイルを選択してください' });
    const invoice = await Invoice.findById(req.params.invoiceId);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });
    if (req.user.role === 'vendor' && String(invoice.vendorId) !== String(req.user.vendorId)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    const att = await Attachment.create({
      invoiceId: invoice._id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
    });
    res.status(201).json({ success: true, data: att });
  } catch (err) {
    next(err);
  }
};

export const list = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.invoiceId);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });
    const list = await Attachment.find({ invoiceId: invoice._id }).lean();
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    const att = await Attachment.findById(req.params.attId);
    if (!att) return res.status(404).json({ success: false, message: '添付が見つかりません' });
    const invoice = await Invoice.findById(att.invoiceId);
    if (req.user.role === 'vendor' && String(invoice.vendorId) !== String(req.user.vendorId)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    try {
      await fs.unlink(att.path);
    } catch (_) {}
    await att.deleteOne();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
