import { Notification } from '../models/Notification.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendNoContent } from '../utils/response.js';
import { parsePagination, buildPaginationMeta, paginatedResponse } from '../utils/pagination.js';

export const listNotifications = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;
  const [total, data] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);
  paginatedResponse(res, data, buildPaginationMeta(total, page, limit));
};

export const markRead = async (req, res) => {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true },
  );
  if (!n) throw AppError.notFound('Notification');
  sendSuccess(res, n);
};

export const markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  sendSuccess(res, { message: 'All notifications marked as read' });
};

export const deleteNotification = async (req, res) => {
  if (!await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id })) throw AppError.notFound('Notification');
  sendNoContent(res);
};
