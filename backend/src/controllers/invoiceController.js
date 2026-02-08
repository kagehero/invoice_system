import Invoice from '../models/Invoice.js';
import Vendor from '../models/Vendor.js';
import Project from '../models/Project.js';
import Attachment from '../models/Attachment.js';
import { validationResult } from 'express-validator';

const TAX_RATE = 0.1;
const STATUS_FLOW = ['draft', 'submitted', 'site_check', 'director_approved', 'executive_approved', 'accounting_confirmed', 'rejected'];

function computeAmounts(amountExcludingTax, taxRate = TAX_RATE) {
  const tax = Math.round(amountExcludingTax * taxRate);
  return { amountExcludingTax, taxAmount: tax, amountIncludingTax: amountExcludingTax + tax };
}

function generateInvoiceNumber() {
  return `INV-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, vendorId, projectId, periodYear, periodMonth, invoiceType } = req.query;
    const q = {};
    if (req.user.role === 'vendor') q.vendorId = req.user.vendorId;
    else {
      if (vendorId) q.vendorId = vendorId;
      if (projectId) q.projectId = projectId;
    }
    if (status) q.status = status;
    if (periodYear) q.periodYear = parseInt(periodYear);
    if (periodMonth) q.periodMonth = parseInt(periodMonth);
    if (invoiceType) q.invoiceType = invoiceType;
    if (req.user.role === 'site_staff' || req.user.role === 'site_director') {
      const Project = (await import('../models/Project.js')).default;
      const projects = await Project.find({ siteId: { $in: req.user.siteIds || [] } }).distinct('_id');
      q.projectId = { $in: projects };
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 20);
    const [items, total] = await Promise.all([
      Invoice.find(q)
        .populate('vendorId', 'companyName representativeName address tel bankName accountNumber')
        .populate('projectId', 'name siteId contractAmount')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Math.min(100, parseInt(limit) || 20))
        .lean(),
      Invoice.countDocuments(q),
    ]);
    res.json({ success: true, data: items, total, page: parseInt(page), limit: parseInt(limit) || 20 });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('vendorId')
      .populate('projectId');
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });
    if (req.user.role === 'vendor' && String(invoice.vendorId._id) !== String(req.user.vendorId)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    const attachments = await Attachment.find({ invoiceId: invoice._id }).lean();
    res.json({ success: true, data: { ...invoice.toObject(), attachments } });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const vendorId = req.user.role === 'vendor' ? req.user.vendorId : req.body.vendorId;
    if (!vendorId) return res.status(400).json({ success: false, message: 'vendorId が必要です' });

    const payload = {
      vendorId,
      projectId: req.body.projectId,
      invoiceType: req.body.invoiceType || 'progress',
      periodYear: req.body.periodYear,
      periodMonth: req.body.periodMonth,
      contractAmount: req.body.contractAmount || 0,
      previousCumulativeAmount: req.body.previousCumulativeAmount || 0,
      remark: req.body.remark,
      items: req.body.items || [],
      status: 'draft',
    };

    let amountExcludingTax = 0;
    (payload.items || []).forEach((it) => {
      const amt = (it.quantity || 0) * (it.unitPrice || 0);
      amountExcludingTax += amt;
    });
    const { amountIncludingTax, taxAmount } = computeAmounts(amountExcludingTax, req.body.taxRate ?? TAX_RATE);
    payload.amountExcludingTax = amountExcludingTax;
    payload.taxAmount = taxAmount;
    payload.amountIncludingTax = amountIncludingTax;
    payload.invoiceNumber = generateInvoiceNumber();

    const invoice = await Invoice.create(payload);
    const populated = await Invoice.findById(invoice._id).populate('vendorId').populate('projectId');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });
    if (req.user.role === 'vendor' && String(invoice.vendorId) !== String(req.user.vendorId)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    if (invoice.status !== 'draft' && invoice.status !== 'rejected') {
      return res.status(400).json({ success: false, message: '下書きまたは差し戻しのもののみ編集できます' });
    }

    const upd = { ...req.body };
    delete upd.invoiceNumber;
    delete upd.status;
    delete upd.submittedAt;
    if (upd.items) {
      let amountExcludingTax = 0;
      upd.items.forEach((it) => { amountExcludingTax += (it.quantity || 0) * (it.unitPrice || 0); });
      const r = computeAmounts(amountExcludingTax, upd.taxRate ?? TAX_RATE);
      upd.amountExcludingTax = r.amountExcludingTax;
      upd.taxAmount = r.taxAmount;
      upd.amountIncludingTax = r.amountIncludingTax;
    }
    Object.assign(invoice, upd);
    await invoice.save();
    const populated = await Invoice.findById(invoice._id).populate('vendorId').populate('projectId');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const submit = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });
    if (req.user.role === 'vendor' && String(invoice.vendorId) !== String(req.user.vendorId)) {
      return res.status(403).json({ success: false, message: '権限がありません' });
    }
    if (invoice.status !== 'draft' && invoice.status !== 'rejected') {
      return res.status(400).json({ success: false, message: '既に提出済みです' });
    }
    invoice.status = 'submitted';
    invoice.submittedAt = new Date();
    invoice.submittedBy = req.user._id;
    invoice.rejectReason = undefined;
    invoice.rejectedBy = undefined;
    invoice.rejectedAt = undefined;
    await invoice.save();
    const populated = await Invoice.findById(invoice._id).populate('vendorId').populate('projectId');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const approve = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });

    const role = req.user.role;
    const nextStatus = {
      site_staff: 'site_check',
      site_director: 'director_approved',
      executive: 'executive_approved',
      accounting: 'accounting_confirmed',
    }[role];
    const requiredPrev = {
      site_staff: 'submitted',
      site_director: 'site_check',
      executive: 'director_approved',
      accounting: 'executive_approved',
    }[role];

    if (!nextStatus || invoice.status !== requiredPrev) {
      return res.status(400).json({ success: false, message: 'このステップでは承認できません' });
    }

    invoice.status = nextStatus;
    invoice.rejectReason = undefined;
    invoice.rejectedBy = undefined;
    invoice.rejectedAt = undefined;
    await invoice.save();

    const Approval = (await import('../models/Approval.js')).default;
    await Approval.create({
      invoiceId: invoice._id,
      step: requiredPrev,
      userId: req.user._id,
      action: 'approved',
      comment: req.body.comment,
    });

    const populated = await Invoice.findById(invoice._id).populate('vendorId').populate('projectId');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const reject = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: '請求が見つかりません' });

    const role = req.user.role;
    const allowed = ['site_staff', 'site_director', 'executive', 'accounting'];
    if (!allowed.includes(role)) return res.status(403).json({ success: false, message: '差し戻し権限がありません' });
    const nonDraft = ['submitted', 'site_check', 'director_approved', 'executive_approved'];
    if (!nonDraft.includes(invoice.status)) {
      return res.status(400).json({ success: false, message: '差し戻しできる状態ではありません' });
    }

    invoice.status = 'rejected';
    invoice.rejectReason = req.body.reason || req.body.comment || '';
    invoice.rejectedBy = req.user._id;
    invoice.rejectedAt = new Date();
    await invoice.save();

    const Approval = (await import('../models/Approval.js')).default;
    await Approval.create({
      invoiceId: invoice._id,
      step: invoice.status,
      userId: req.user._id,
      action: 'rejected',
      comment: invoice.rejectReason,
    });

    const populated = await Invoice.findById(invoice._id).populate('vendorId').populate('projectId');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};
