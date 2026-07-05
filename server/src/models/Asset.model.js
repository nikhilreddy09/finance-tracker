import mongoose from 'mongoose';
import { AssetType } from '@finance/shared/enums';

const assetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, enum: Object.values(AssetType), required: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    currentValue: { type: Number, required: true, min: 0 },
    purchaseDate: { type: Date },
    currency: { type: String, default: 'USD', maxlength: 3 },
    notes: { type: String, maxlength: 500 },
    depreciationRate: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true },
);

assetSchema.virtual('appreciation').get(function () {
  return this.currentValue - this.purchasePrice;
});

assetSchema.virtual('appreciationPercent').get(function () {
  if (!this.purchasePrice) return 0;
  return ((this.currentValue - this.purchasePrice) / this.purchasePrice) * 100;
});

assetSchema.index({ type: 1 });
assetSchema.set('toJSON', { virtuals: true });

export const Asset = mongoose.model('Asset', assetSchema);
