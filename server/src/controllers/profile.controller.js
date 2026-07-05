import { Profile } from '../models/Profile.model.js';
import { sendSuccess } from '../utils/response.js';

const getOrCreateProfile = async (userId) => {
  let profile = await Profile.findOne({ user: userId });
  if (!profile) {
    profile = await Profile.create({ user: userId, householdName: 'My Household' });
  }
  return profile;
};

export const getProfile = async (req, res) => {
  const profile = await getOrCreateProfile(req.user._id);
  sendSuccess(res, profile);
};

export const updateProfile = async (req, res) => {
  let profile = await Profile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await Profile.create({ user: req.user._id, householdName: 'My Household', ...req.body });
  } else {
    Object.assign(profile, req.body);
    await profile.save();
  }
  sendSuccess(res, profile);
};

export const updateDashboardLayout = async (req, res) => {
  const profile = await getOrCreateProfile(req.user._id);
  profile.dashboardLayout = req.body.layout ?? [];
  await profile.save();
  sendSuccess(res, profile);
};
