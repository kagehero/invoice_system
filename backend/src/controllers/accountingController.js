import Invoice from '../models/Invoice.js';
import Vendor from '../models/Vendor.js';
import Project from '../models/Project.js';
import Site from '../models/Site.js';
import ExcelJS from 'exceljs';

export const aggregation = async (req, res, next) => {
  try {
    const { periodYear, periodMonth, siteId, vendorId } = req.query;
    const match = { status: 'accounting_confirmed' };
    if (periodYear) match.periodYear = parseInt(periodYear);
    if (periodMonth) match.periodMonth = parseInt(periodMonth);
    if (vendorId) match.vendorId = vendorId;
    if (siteId) {
      const projects = await Project.find({ siteId }).distinct('_id');
      match.projectId = { $in: projects };
    }

    const list = await Invoice.aggregate([
      { $match: match },
      {
        $lookup: {
          from: 'vendors',
          localField: 'vendorId',
          foreignField: '_id',
          as: 'vendor',
        },
      },
      { $unwind: '$vendor' },
      {
        $lookup: {
          from: 'projects',
          localField: 'projectId',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: '$project' },
      {
        $group: {
          _id: { vendorId: '$vendorId', projectId: '$projectId' },
          vendorName: { $first: '$vendor.companyName' },
          projectName: { $first: '$project.name' },
          siteId: { $first: '$project.siteId' },
          totalExcludingTax: { $sum: '$amountExcludingTax' },
          totalTax: { $sum: '$taxAmount' },
          totalIncludingTax: { $sum: '$amountIncludingTax' },
          count: { $sum: 1 },
        },
      },
      { $sort: { vendorName: 1, projectName: 1 } },
    ]);

    const byVendor = await Invoice.aggregate([
      { $match: match },
      { $group: { _id: '$vendorId', totalExcludingTax: { $sum: '$amountExcludingTax' }, totalTax: { $sum: '$taxAmount' }, totalIncludingTax: { $sum: '$amountIncludingTax' }, count: { $sum: 1 } } },
      { $lookup: { from: 'vendors', localField: '_id', foreignField: '_id', as: 'v' } },
      { $unwind: '$v' },
      { $project: { vendorName: '$v.companyName', totalExcludingTax: 1, totalTax: 1, totalIncludingTax: 1, count: 1 } },
    ]);

    let grandTotal = { totalExcludingTax: 0, totalTax: 0, totalIncludingTax: 0, count: 0 };
    byVendor.forEach((v) => {
      grandTotal.totalExcludingTax += v.totalExcludingTax;
      grandTotal.totalTax += v.totalTax;
      grandTotal.totalIncludingTax += v.totalIncludingTax;
      grandTotal.count += v.count;
    });

    res.json({
      success: true,
      data: {
        list,
        byVendor,
        grandTotal,
        filters: { periodYear: periodYear ? parseInt(periodYear) : null, periodMonth: periodMonth ? parseInt(periodMonth) : null, siteId: siteId || null, vendorId: vendorId || null },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const exportExcel = async (req, res, next) => {
  try {
    const { periodYear, periodMonth } = req.query;
    const match = { status: 'accounting_confirmed' };
    if (periodYear) match.periodYear = parseInt(periodYear);
    if (periodMonth) match.periodMonth = parseInt(periodMonth);

    const invoices = await Invoice.find(match)
      .populate('vendorId', 'companyName representativeName address tel bankName bankBranch accountNumber accountHolder')
      .populate('projectId', 'name')
      .sort({ vendorId: 1, periodYear: 1, periodMonth: 1 })
      .lean();

    const rows = invoices.map((inv) => ({
      請求番号: inv.invoiceNumber,
      協力業者: inv.vendorId?.companyName,
      工事名: inv.projectId?.name,
      対象年: inv.periodYear,
      対象月: inv.periodMonth,
      請求種別: inv.invoiceType === 'progress' ? '出来高' : inv.invoiceType === 'labor' ? '常用' : '材料',
      税抜金額: inv.amountExcludingTax,
      消費税: inv.taxAmount,
      税込金額: inv.amountIncludingTax,
      提出日: inv.submittedAt ? new Date(inv.submittedAt).toLocaleDateString('ja-JP') : '',
    }));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('支払い内訳');
    const columns = ['請求番号', '協力業者', '工事名', '対象年', '対象月', '請求種別', '税抜金額', '消費税', '税込金額', '提出日'];
    const data = rows.length ? rows : [{ 請求番号: '', 協力業者: '', 工事名: '', 対象年: '', 対象月: '', 請求種別: '', 税抜金額: 0, 消費税: 0, 税込金額: 0, 提出日: '' }];
    worksheet.columns = columns.map((key) => ({ header: key, key, width: 14 }));
    data.forEach((row) => worksheet.addRow(columns.map((key) => row[key])));
    const buf = await workbook.xlsx.writeBuffer();
    const filename = `payment_summary_${periodYear || 'all'}_${periodMonth || 'all'}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buf);
  } catch (err) {
    next(err);
  }
};

export const exportCsv = async (req, res, next) => {
  try {
    const { periodYear, periodMonth } = req.query;
    const match = { status: 'accounting_confirmed' };
    if (periodYear) match.periodYear = parseInt(periodYear);
    if (periodMonth) match.periodMonth = parseInt(periodMonth);

    const invoices = await Invoice.find(match)
      .populate('vendorId', 'companyName')
      .populate('projectId', 'name')
      .sort({ vendorId: 1, periodYear: 1, periodMonth: 1 })
      .lean();

    const headers = ['請求番号', '協力業者', '工事名', '対象年', '対象月', '請求種別', '税抜金額', '消費税', '税込金額'];
    const escape = (v) => (v == null ? '' : String(v).replace(/"/g, '""'));
    const row = (o) => [
      o.invoiceNumber,
      o.vendorId?.companyName,
      o.projectId?.name,
      o.periodYear,
      o.periodMonth,
      o.invoiceType === 'progress' ? '出来高' : o.invoiceType === 'labor' ? '常用' : '材料',
      o.amountExcludingTax,
      o.taxAmount,
      o.amountIncludingTax,
    ]
      .map(escape)
      .map((c) => `"${c}"`)
      .join(',');
    const csv = [headers.join(','), ...invoices.map(row)].join('\n');
    const filename = `payment_summary_${periodYear || 'all'}_${periodMonth || 'all'}.csv`;
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.send('\uFEFF' + csv);
  } catch (err) {
    next(err);
  }
};
