// WBS 2.3.1 — Interview selection rules — Assigned: Antonio Juan Tena
const { Op } = require('sequelize')
const { Interview, Resident } = require('../models')
const { HttpError } = require('../utils/errors')
const { shiftMonth } = require('../utils/date')
const { notifyInterview } = require('./notificationService')

async function selectInterviewee({ month, resident, userId }) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '')) throw new HttpError(400, 'Month must be YYYY-MM')
  if (!(await Resident.findByPk(resident))) throw new HttpError(404, 'Resident not found')
  if (await Interview.findOne({ where: { month } })) throw new HttpError(409, `An interviewee for ${month} is already saved`)

  // Same person cannot be chosen in two consecutive months (check both neighbours).
  const adjacent = await Interview.findOne({ where: { residentRef: resident, month: { [Op.in]: [shiftMonth(month, -1), shiftMonth(month, 1)] } } })
  if (adjacent) throw new HttpError(409, `This resident was interviewed in ${adjacent.month}. Choose someone else for ${month}.`)

  const created = await Interview.create({ month, residentRef: resident, selectedBy: userId })
  const interview = await Interview.findByPk(created.id, { include: [{ model: Resident, as: 'resident' }] })
  await notifyInterview(interview)
  return interview
}

module.exports = { selectInterviewee }
