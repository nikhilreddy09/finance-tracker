import { Asset } from '../models/Asset.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listAssets = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const assets = await Asset.find(filter).sort({ currentValue: -1 });
  sendSuccess(res, assets);
};

export const createAsset = async (req, res) => {
  sendCreated(res, await Asset.create({ ...req.body, user: req.user._id }));
};

export const getAsset = async (req, res) => {
  const asset = await Asset.findOne({ _id: req.params.id, user: req.user._id });
  if (!asset) throw AppError.notFound('Asset');
  sendSuccess(res, asset);
};

export const updateAsset = async (req, res) => {
  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!asset) throw AppError.notFound('Asset');
  sendSuccess(res, asset);
};

export const deleteAsset = async (req, res) => {
  if (!await Asset.findOneAndDelete({ _id: req.params.id, user: req.user._id })) throw AppError.notFound('Asset');
  sendNoContent(res);
};
