import mongoose from 'mongoose';
import { CategoryType } from '@finance/shared/enums';

const categorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    type: { type: String, enum: Object.values(CategoryType), required: true },
    icon: { type: String, default: 'tag', maxlength: 50 },
    color: { type: String, default: '#94a3b8', maxlength: 7 },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    isDefault: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

categorySchema.index({ type: 1, isArchived: 1 });

export const Category = mongoose.model('Category', categorySchema);
