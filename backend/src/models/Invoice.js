import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema({
  workTypeName: { type: String, trim: true },
  quantity: { type: Number, default: 0 },
  unit: { type: String, trim: true },
  unitPrice: { type: Number, default: 0 },
  amount: { type: Number, default: 0 },
  remark: { type: String, trim: true },
}, { _id: true });

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, trim: true, unique: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    invoiceType: {
      type: String,
      enum: ['progress', 'labor', 'material'],
      required: true,
    },
    periodYear: { type: Number, required: true },
    periodMonth: { type: Number, required: true },
    closingDate: { type: Date },
    requestDate: { type: Date },
    amountExcludingTax: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    amountIncludingTax: { type: Number, default: 0 },
    contractAmount: { type: Number, default: 0 },
    previousCumulativeAmount: { type: Number, default: 0 },
    remark: { type: String, trim: true },
    items: [invoiceItemSchema],
    status: {
      type: String,
      enum: ['draft', 'submitted', 'site_check', 'director_approved', 'executive_approved', 'accounting_confirmed', 'rejected'],
      default: 'draft',
    },
    submittedAt: { type: Date },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectReason: { type: String, trim: true },
    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectedAt: { type: Date },
  },
  { timestamps: true }
);

invoiceSchema.index({ vendorId: 1, periodYear: 1, periodMonth: 1 });
invoiceSchema.index({ projectId: 1, status: 1 });
invoiceSchema.index({ status: 1 });

export default mongoose.model('Invoice', invoiceSchema);
