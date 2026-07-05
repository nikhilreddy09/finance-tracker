import { Investment } from '../models/Investment.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listInvestments = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const investments = await Investment.find(filter).populate('account', 'name').sort({ createdAt: -1 });
  sendSuccess(res, investments);
};

export const createInvestment = async (req, res) => {
  sendCreated(res, await Investment.create({ ...req.body, user: req.user._id }));
};

export const getInvestment = async (req, res) => {
  const investment = await Investment.findOne({ _id: req.params.id, user: req.user._id }).populate('account', 'name');
  if (!investment) throw AppError.notFound('Investment');
  sendSuccess(res, investment);
};

export const updateInvestment = async (req, res) => {
  const investment = await Investment.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!investment) throw AppError.notFound('Investment');
  sendSuccess(res, investment);
};

export const deleteInvestment = async (req, res) => {
  if (!await Investment.findOneAndDelete({ _id: req.params.id, user: req.user._id })) throw AppError.notFound('Investment');
  sendNoContent(res);
};
