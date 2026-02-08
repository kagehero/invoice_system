import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema(
  {
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, trim: true },
    size: { type: Number, default: 0 },
    path: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Attachment', attachmentSchema);
