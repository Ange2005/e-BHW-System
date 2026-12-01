// WBS 4.3.1 — Julius P. Quijano
// WBS 3.3.3 / 4.3.1 — Vaccination program and report data — Assigned: Azhlie D. Ramos, Julius P. Quijano
const { Op } = require('sequelize')
const { Resident, Child, Vaccination, Notification } = require('../models')
const PROGRAM = require('../config/vaccinationProgram')
const { addMonths, ageInMonths, daysBetween, todayStr } = require('../utils/date')
const { HttpError, asyncHandler } = require('../utils/errors')

const statusOf = (days) => (days < 0 ? 'overdue' : days <= 14 ? 'soon' : 'upcoming') // soon = within 14 days

// GET /api/vaccinations — every child with their vaccination program, due dates and status.
// A resident gets only the children under their own profile; BHW / nurse get all children.
exports.list = asyncHandler(async(req, res) => {
    const parent = { model: Resident, as: 'parent', ...(req.user.role === 'resident' && { where: { userId: req.user.id } }) }
    const children = await Child.findAll({
        include: [parent],
        order: [
            ['name', 'ASC']
        ]
    })
    const given = children.length ? await Vaccination.findAll({
        where: {
            childRef: {
                [Op.in]: children.map((c) => c.id)
            }
        }
    }) : []
    const today = todayStr()

    res.json(children.map((c) => ({
        _id: c.id,
        name: c.name,
        birthdate: c.birthdate,
        is4Ps: c.parent.is4Ps,
        parent: c.parent.name,
        ageMonths: ageInMonths(c.birthdate, today),
        schedule: PROGRAM.map((step) => {
            const dueDate = addMonths(c.birthdate, step.month)
            const daysUntil = daysBetween(today, dueDate)
            const vaccines = step.vaccines.map((name) => {
                const rec = given.find((g) => g.childRef === c.id && g.month === step.month && g.vaccine === name)
                return {
                    name,
                    status: rec ? 'done' : statusOf(daysUntil),
                    recordId: rec ? rec.id : null,
                    givenOn: rec ? rec.givenOn : null
                }
            })
            return { month: step.month, dueDate, daysUntil, status: vaccines.every((v) => v.status === 'done') ? 'done' : statusOf(daysUntil), vaccines }
        }),
    })))
})
