import { Liability } from '../models/Liability.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listLiabilities = async (req, res) => {
  const filter = req.query.type ? { type: req.query.type } : {};
  const liabilities = await Liability.find(filter).populate('account', 'name').sort({ currentBalance: -1 });
  sendSuccess(res, liabilities);
};
export const createLiability = async (req, res) => { sendCreated(res, await Liability.create(req.body)); };
export const getLiability = async (req, res) => {
  const l = await Liability.findById(req.params.id).populate('account', 'name');
  if (!l) throw AppError.notFound('Liability');
  sendSuccess(res, l);
};
export const updateLiability = async (req, res) => {
  const l = await Liability.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!l) throw AppError.notFound('Liability');
  sendSuccess(res, l);
};
export const deleteLiability = async (req, res) => {
  if (!await Liability.findByIdAndDelete(req.params.id)) throw AppError.notFound('Liability');
  sendNoContent(res);
};
