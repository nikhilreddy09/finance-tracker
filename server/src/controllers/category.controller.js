import { Category } from '../models/Category.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listCategories = async (req, res) => {
  const filter = { user: req.user._id, isArchived: false };
  if (req.query.type) filter.type = req.query.type;
  const categories = await Category.find(filter).populate('parent', 'name color icon').sort({ name: 1 });
  sendSuccess(res, categories);
};

export const createCategory = async (req, res) => {
  const category = await Category.create({ ...req.body, user: req.user._id });
  sendCreated(res, category);
};

export const getCategory = async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, user: req.user._id }).populate('parent');
  if (!category) throw AppError.notFound('Category');
  sendSuccess(res, category);
};

export const updateCategory = async (req, res) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!category) throw AppError.notFound('Category');
  sendSuccess(res, category);
};

export const deleteCategory = async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
  if (!category) throw AppError.notFound('Category');
  if (category.isDefault) throw AppError.badRequest('Cannot delete default categories');
  category.isArchived = true;
  await category.save();
  sendNoContent(res);
};
