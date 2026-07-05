import { SavingsGoal } from '../models/SavingsGoal.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';

export const listGoals = async (req, res) => {
  const goals = await SavingsGoal.find({ user: req.user._id }).populate('account', 'name').sort({ createdAt: -1 });
  sendSuccess(res, goals);
};

export const createGoal = async (req, res) => {
  const goal = await SavingsGoal.create({ ...req.body, user: req.user._id });
  sendCreated(res, goal);
};

export const getGoal = async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id }).populate('account', 'name balance');
  if (!goal) throw AppError.notFound('Savings goal');
  sendSuccess(res, goal);
};

export const updateGoal = async (req, res) => {
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!goal) throw AppError.notFound('Savings goal');
  sendSuccess(res, goal);
};

export const deleteGoal = async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) throw AppError.notFound('Savings goal');
  sendNoContent(res);
};

export const deposit = async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) throw AppError.badRequest('Invalid deposit amount');
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw AppError.notFound('Savings goal');
  goal.savedAmount = Math.min(goal.targetAmount, goal.savedAmount + amount);
  if (goal.savedAmount >= goal.targetAmount && !goal.isCompleted) {
    goal.isCompleted = true;
    goal.completedAt = new Date();
  }
  await goal.save();
  sendSuccess(res, goal);
};
