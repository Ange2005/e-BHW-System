// WBS 4.6.1 — Analytics backend — Assigned: Julius P. Quijano
const { Op, fn, col, literal } = require('sequelize')
const { Resident, Child, MedicalRecord, Schedule, VaccineRequest, User, Administration, Vaccination } = require('../models')
const { monthKey } = require('../utils/date')
const { asyncHandler } = require('../utils/errors')

// { value: count } for a column
const countBy = async(Model, field) => {
    const rows = await Model.findAll({ attributes: [field, [fn('COUNT', col('id')), 'n']], group: [field], raw: true })
    return Object.fromEntries(rows.map((r) => [r[field], Number(r.n)]))
}

// GET /api/analytics — summary numbers for the dashboard. Account counts are nurse-only.
exports.summary = asyncHandler(async(req, res) => {
    const today = new Date().toLocaleDateString('en-CA')
    const monthStart = `${monthKey()}-01`
    const [childCount, total, fourPs, byType, schedStatus, schedCategory, vaccineStatus, upcoming, updatedThisMonth, perMonth, personnel] = await Promise.all([
        Child.count(),
        Resident.count(),
        Resident.count({ where: { is4Ps: true } }),
        countBy(Resident, 'type'),
        countBy(Schedule, 'status'),
        countBy(Schedule, 'category'),
        countBy(VaccineRequest, 'status'),
        Schedule.count({
            where: {
                status: 'Scheduled',
                date: {
                    [Op.gte]: today
                }
            }
        }),
        MedicalRecord.count({
            distinct: true,
            col: 'residentRef',
            where: {
                date: {
                    [Op.gte]: monthStart
                }
            }
        }),
        MedicalRecord.findAll({
            attributes: [
                [fn('DATE_FORMAT', col('date'), '%Y-%m'), 'month'],
                [fn('COUNT', col('id')), 'count']
            ],
            group: ['month'],
            order: [
                [literal('month'), 'DESC']
            ],
            limit: 12,
            raw: true,
        }),
        req.user.role === 'nurse' ? countBy(User, 'role') : null,
    ])
    res.json({
        distribution: { records: await Administration.count(), quantity: await Administration.sum('quantity') || 0 },
        vaccinationDoses: await Vaccination.count(),
        residents: { total, fourPs, nonMembers: total - fourPs, byType: {...byType, child: childCount }, withoutUpdateThisMonth: total - updatedThisMonth },
        schedules: { upcoming, byStatus: schedStatus, byCategory: schedCategory },
        vaccineRequests: { byStatus: vaccineStatus },
        recordsPerMonth: perMonth.reverse().map((r) => ({ month: r.month, count: Number(r.count) })),
        ...(personnel && { personnel }),
    })
})