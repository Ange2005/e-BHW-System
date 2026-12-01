// WBS 3.3.1 / 3.3.2 / 3.3.4 — Notification retrieval — Assigned: Azhlie D. Ramos
const { Notification } = require('../models')
const { HttpError, asyncHandler } = require('../utils/errors')

// WBS 3.3.4 — Azhlie D. Ramos: refresh reminders on notification access
exports.mine = asyncHandler(async (req, res) => {
  if(req.user.role==='resident') await require('../services/notificationService').refreshReminders(req.user.id)
  res.json(await Notification.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']], limit: 50 }))
})
exports.markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOne({ where: { id: req.params.id, userId: req.user.id } })
  if (!n) throw new HttpError(404, 'Notification not found')
  res.json(await n.update({ read: true }))
})
