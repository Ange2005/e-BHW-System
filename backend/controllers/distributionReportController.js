// WBS 4.4.1 — Julius P. Quijano
const { Op } = require('sequelize')
const { Batch, Administration, Resident, User } = require('../models')
const { asyncHandler: wrap } = require('../utils/errors')
const { residentIds } = require('../utils/search')
const include = [
    { model: Batch, as: 'batch' },
    { model: Resident, as: 'resident' },
    { model: User, as: 'staff', attributes: ['id','name'] }
]

// WBS 1.6.2 / 4.4.1 — Administration search and report data — Assigned: Angelyn D. Bagunas, Julius P. Quijano
exports.list = wrap(async(req, res) => {
    const { q, from, to } = req.query
    const where = {}

    if (from || to)
        where.date = {...(from && {
                [Op.gte]: from
            }),
            ...(to && {
                [Op.lte]: to
            })
        }

    if (q) where[Op.or] = [{
            residentRef: {
                [Op.in]: await residentIds(q)
            }
        },
        {
            '$batch.name$': {
                [Op.like]: `%${q}%`
            }
        }
    ]

    res.json(await Administration.findAll({
        where,
        include,
        order: [
            ['date', 'DESC']
        ]
    }))
})
