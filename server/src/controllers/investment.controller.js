import { Investment } from '../models/Investment.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listInvestments = async (req, res) => {
  const filter = {};
  if (req.query.type) filter.type = req.query.type;
  const investments = await Investment.find(filter).populate('account', 'name').sort({ createdAt: -1 });
  sendSuccess(res, investments);
};

export const createInvestment = async (req, res) => {
  const investment = await Investment.create(req.body);
  sendCreated(res, investment);
};

export const getInvestment = async (req, res) => {
  const investment = await Investment.findById(req.params.id).populate('account', 'name');
  if (!investment) throw AppError.notFound('Investment');
  sendSuccess(res, investment);
};

export const updateInvestment = async (req, res) => {
  const investment = await Investment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!investment) throw AppError.notFound('Investment');
  sendSuccess(res, investment);
};

export const deleteInvestment = async (req, res) => {
  const investment = await Investment.findByIdAndDelete(req.params.id);
  if (!investment) throw AppError.notFound('Investment');
  sendNoContent(res);
};
