import { Liability } from '../models/Liability.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listLiabilities = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const liabilities = await Liability.find(filter).populate('account', 'name').sort({ currentBalance: -1 });
  sendSuccess(res, liabilities);
};

export const createLiability = async (req, res) => {
  sendCreated(res, await Liability.create({ ...req.body, user: req.user._id }));
};

export const getLiability = async (req, res) => {
  const l = await Liability.findOne({ _id: req.params.id, user: req.user._id }).populate('account', 'name');
  if (!l) throw AppError.notFound('Liability');
  sendSuccess(res, l);
};

export const updateLiability = async (req, res) => {
  const l = await Liability.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!l) throw AppError.notFound('Liability');
  sendSuccess(res, l);
};

export const deleteLiability = async (req, res) => {
  if (!await Liability.findOneAndDelete({ _id: req.params.id, user: req.user._id })) throw AppError.notFound('Liability');
  sendNoContent(res);
};
