import { Asset } from '../models/Asset.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listAssets = async (req, res) => {
  const filter = req.query.type ? { type: req.query.type } : {};
  const assets = await Asset.find(filter).sort({ currentValue: -1 });
  sendSuccess(res, assets);
};
export const createAsset = async (req, res) => { sendCreated(res, await Asset.create(req.body)); };
export const getAsset = async (req, res) => {
  const asset = await Asset.findById(req.params.id);
  if (!asset) throw AppError.notFound('Asset');
  sendSuccess(res, asset);
};
export const updateAsset = async (req, res) => {
  const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!asset) throw AppError.notFound('Asset');
  sendSuccess(res, asset);
};
export const deleteAsset = async (req, res) => {
  if (!await Asset.findByIdAndDelete(req.params.id)) throw AppError.notFound('Asset');
  sendNoContent(res);
};
