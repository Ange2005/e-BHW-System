// WBS 2.3.1 / 2.3.2 — Interview controller — Assigned: Antonio Juan Tena
const { Interview, Resident } = require('../models')
const { selectInterviewee } = require('../services/interviewService')
const { monthKey } = require('../utils/date')
const { asyncHandler } = require('../utils/errors')

exports.history = asyncHandler(async (req, res) =>
  res.json(await Interview.findAll({ include: [{ model: Resident, as: 'resident' }], order: [['month', 'DESC']] })))
exports.select = asyncHandler(async (req, res) =>
  res.status(201).json(await selectInterviewee({ month: req.body.month || monthKey(), resident: req.body.resident, userId: req.user.id })))
