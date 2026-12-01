// WBS 1.2.1–1.4.2 / 2.2.1–2.2.2 / 3.3.3 — Shared schedules — Assigned: Angelyn D. Bagunas, Antonio Juan Tena, Azhlie D. Ramos
const { Op } = require('sequelize')
const { Schedule, Resident, Child } = require('../models')
const { HttpError } = require('../utils/errors')
const crud = require('../utils/crud')
const { residentIds, residentScope } = require('../utils/search')
const { notifySchedule } = require('../services/notificationService')

// GET /schedules?q=name-or-ID&date=YYYY-MM-DD&category=&status=&resident=<id>
module.exports = crud(Schedule, {
  label: 'Schedule',
  include: [{ model: Resident, as: 'resident' }, { model: Child, as: 'child' }],
  order: [['date', 'ASC'], ['time', 'ASC']],
  scope: residentScope,
  // WBS 1.2.2 / 1.3.2 / 1.4.2 — Angelyn D. Bagunas: search and filter.
  filter: async ({ q, date, category, status, resident }) => ({
    ...(q && { residentRef: { [Op.in]: await residentIds(q) } }),
    ...(resident && { residentRef: resident }),
    ...(category && { category }),
    ...(status && { status }),
    ...(date && { date }),
  }),
  beforeSave: async (req, body) => {
    if (body.resident) body.residentRef = body.resident
    delete body.resident
    if ('child' in body) { body.childRef = body.child || null; delete body.child } // optional: schedule for one of the resident's children
    // WBS 1.2.1 / 1.3.1 / 1.4.1 — Angelyn D. Bagunas; 2.2.1 — Antonio Juan Tena
    if (req.method === 'POST' || 'residentRef' in body || 'category' in body || 'childRef' in body) {
      const old = req.method === 'POST' ? null : await Schedule.findByPk(req.params.id)
      const r = await Resident.findByPk(body.residentRef ?? old?.residentRef)
      if (!r) throw new HttpError(400, 'Select a valid resident')
      const category = body.category ?? old?.category
      if (category === 'prenatal' && r.type !== 'pregnant') throw new HttpError(400, 'Select a pregnant resident')
      if (category === '4ps' && !r.is4Ps) throw new HttpError(400, 'Select a 4Ps member')
      if (category === 'vaccination' && !('childRef' in body ? body.childRef : old?.childRef)) throw new HttpError(400, 'Select a child')
    }
    if (body.childRef) {
      const owner = body.residentRef ?? (await Schedule.findByPk(req.params.id))?.residentRef
      if (!(await Child.count({ where: { id: body.childRef, residentRef: owner } }))) throw new HttpError(400, 'That child does not belong to the selected resident')
    }
    if (req.method === 'POST') body.status = 'Scheduled'
  },
  afterSave: (doc, req) => notifySchedule(doc, req.method === 'POST' ? 'assigned' : 'updated'),
})
