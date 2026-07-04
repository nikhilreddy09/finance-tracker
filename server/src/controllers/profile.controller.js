import { Profile } from '../models/Profile.model.js';
import { sendSuccess } from '../utils/response.js';

const getOrCreateProfile = async () => {
  let profile = await Profile.findOne();
  if (!profile) {
    profile = await Profile.create({ householdName: 'My Household' });
  }
  return profile;
};

export const getProfile = async (_req, res) => {
  const profile = await getOrCreateProfile();
  sendSuccess(res, profile);
};

export const updateProfile = async (req, res) => {
  let profile = await Profile.findOne();
  if (!profile) {
    profile = await Profile.create({ householdName: 'My Household', ...req.body });
  } else {
    Object.assign(profile, req.body);
    await profile.save();
  }
  sendSuccess(res, profile);
};

export const updateDashboardLayout = async (req, res) => {
  const profile = await getOrCreateProfile();
  profile.dashboardLayout = req.body.layout ?? [];
  await profile.save();
  sendSuccess(res, profile);
};
