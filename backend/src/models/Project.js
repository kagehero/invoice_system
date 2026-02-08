import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    siteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    contractAmount: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0.1 },
    startDate: { type: Date },
    plannedEndDate: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
