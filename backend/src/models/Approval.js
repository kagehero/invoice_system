import mongoose from 'mongoose';

const approvalSchema = new mongoose.Schema(
  {
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    step: {
      type: String,
      enum: ['site_check', 'director', 'executive', 'accounting'],
      required: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, enum: ['approved', 'rejected'], required: true },
    comment: { type: String, trim: true },
  },
  { timestamps: true }
);

approvalSchema.index({ invoiceId: 1, step: 1 });

export default mongoose.model('Approval', approvalSchema);
