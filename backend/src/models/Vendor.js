import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    companyNameKana: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    address: { type: String, trim: true },
    addressBuilding: { type: String, trim: true },
    tel: { type: String, trim: true },
    fax: { type: String, trim: true },
    representativeTitle: { type: String, trim: true },
    representativeName: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    invoiceNumber: { type: String, trim: true },
    bankName: { type: String, trim: true },
    bankBranch: { type: String, trim: true },
    accountType: { type: String, trim: true },
    accountNumber: { type: String, trim: true },
    accountHolder: { type: String, trim: true },
    defaultInvoiceType: {
      type: String,
      enum: ['progress', 'labor', 'material'],
      default: 'progress',
    },
    taxRate: { type: Number, default: 0.1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Vendor', vendorSchema);
