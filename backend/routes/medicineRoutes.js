const router = require('express').Router()
const { Op } = require('sequelize')
const { sequelize, Batch, Administration, Correction, Resident, User, Schedule } = require('../models')
const { protect, restrictTo } = require('../utils/auth')
const { asyncHandler: wrap, HttpError } = require('../utils/errors')
const { residentIds } = require('../utils/search')

const fail = msg => { throw new HttpError(400, msg) }
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })

// WBS 1.5.2 — Stock and expiry classification — Assigned: Angelyn D. Bagunas
const status = b => b.quantity === 0 ? 'Out of Stock' :
    b.reorder == null ? 'Not configured' :
    b.quantity <= b.reorder ? 'Low Stock' : 'In Stock'

const expiry = b => b.expiry < today() ? 'Expired' :
    (Date.parse(b.expiry) - Date.parse(today())) / 86400000 <= 30 ?
    'Near expiry' : 'Valid'

const fields = ['name', 'strength', 'form', 'batch', 'unit', 'quantity', 'reorder', 'expiry']
const pick = (b, keys) => Object.fromEntries(keys.filter(k => k in b).map(k => [k, b[k]]))

router.use(protect, restrictTo('nurse', 'bhw'))

// WBS 1.5.1 / 1.5.2 — Inventory retrieval and filtering — Assigned: Angelyn D. Bagunas
router.get('/batches', wrap(async(req, res) => {
    const rows = (await Batch.findAll()).map(b => ({
        ...b.toJSON(),
        status: status(b),
        expiryStatus: expiry(b)
    }))

    const q = String(req.query.q || '').trim().toLowerCase()

    res.json(rows.filter(b =>
        (!q || [b.name, b.batch, b.strength].some(v =>
            String(v || '').toLowerCase().includes(q)
        )) && (!req.query.status || b.status === req.query.status)
    ))
}))

const nurse = restrictTo('nurse', )

// WBS 1.5.1 — Inventory creation and correction — Assigned: Angelyn D. Bagunas
router.post('/batches', nurse, wrap(async(req, res) =>
    res.status(201).json(await Batch.create(pick(req.body, fields)))
))

router.put('/batches/:id', nurse, wrap(async(req, res) =>
    res.json(await sequelize.transaction(async t => {
        const b = await Batch.findByPk(req.params.id, {
            transaction: t,
            lock: t.LOCK.UPDATE
        })

        if (!b) fail('Batch not found')

        const changes = pick(req.body, fields)

        if ('unit' in changes && changes.unit !== b.unit &&
            await Administration.count({ where: { batchId: b.id }, transaction: t }))
            fail('Cannot change the unit of a batch with administration records')

        if ('quantity' in changes && Number(changes.quantity) !== b.quantity) {
            if (!String(req.body.reason || '').trim())
                fail('Stock correction reason is required')

            await Correction.create({
                batchId: b.id,
                before: b.quantity,
                after: changes.quantity,
                reason: req.body.reason,
                userId: req.user.id
            }, { transaction: t })
        }

        return b.update(changes, { transaction: t })
    }))
))

const include = [
    { model: Batch, as: 'batch' },
    { model: Resident, as: 'resident' },
    { model: User, as: 'staff' }
]

// WBS 1.6.2 / 4.4.1 — Administration search and report data — Assigned: Angelyn D. Bagunas, Julius P. Quijano
router.get('/administrations', wrap(async(req, res) => {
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
}))

// WBS 1.6.1 — Administration save and stock reconciliation — Assigned: Angelyn D. Bagunas
const save = wrap(async(req, res) => {
    const result = await sequelize.transaction(async t => {
        const old = req.params.id ?
            await Administration.findByPk(req.params.id, {
                transaction: t,
                lock: t.LOCK.UPDATE
            }) : null

        if (req.params.id && !old) fail('Record not found')

        const v = {
            ...(old ? old.toJSON() : {}),
            ...pick(req.body, ['residentRef', 'batchId', 'quantity', 'date', 'remarks'])
        }

        const n = Number(v.quantity)

        if (!Number.isSafeInteger(n) || n <= 0)
            fail('Enter a positive whole quantity')

        if (!v.date || !await Resident.findByPk(v.residentRef, { transaction: t }))
            fail('Resident and date required')

        const ids = [...new Set([
            Number(v.batchId), ...(old ? [old.batchId] : [])
        ])].sort((a, b) => a - b)

        const batches = await Batch.findAll({
            where: { id: ids },
            order: [
                ['id', 'ASC']
            ],
            transaction: t,
            lock: t.LOCK.UPDATE
        })

        const b = batches.find(x => x.id === Number(v.batchId))
        if (!b) fail('Batch not found')

        if (old) {
            const prev = batches.find(x => x.id === old.batchId)
            prev.quantity += old.quantity
        }

        if (b.expiry < v.date) fail('Batch expired on administration date')
        if (b.quantity < n) fail('Insufficient stock')

        b.quantity -= n

        for (const x of batches) await x.save({ transaction: t })

        const values = {
            ...pick(v, ['residentRef', 'batchId', 'date', 'remarks']),
            quantity: n
        }

        return old ?
            old.update(values, { transaction: t }) :
            Administration.create({
                ...values,
                staffId: req.user.id
            }, { transaction: t })
    })

    res.status(req.params.id ? 200 : 201).json(result)
})

router.post('/administrations', nurse, save)
router.put('/administrations/:id', nurse, save)

// WBS 1.1.1 — Nurse dashboard data — Assigned: Angelyn D. Bagunas
router.get('/dashboard', nurse, wrap(async(req, res) => {
    const schedules = await Schedule.findAll({
        where: {
            status: 'Scheduled',
            date: {
                [Op.gte]: today()
            }
        },
        include: [{ model: Resident, as: 'resident' }],
        order: [
            ['date', 'ASC'],
            ['time', 'ASC']
        ]
    })

    const batches = await Batch.findAll()

    const counts = await Promise.all(
        ['Scheduled', 'Completed', 'Cancelled'].map(status =>
            Schedule.count({ where: { status } })
        )
    )

    res.json({
        schedules,
        stock: await Batch.sum('quantity') || 0,
        administrations: await Administration.count(),
        batchCount: batches.length,
        lowStock: batches.filter(b => status(b) === 'Low Stock').length,
        outOfStock: batches.filter(b => status(b) === 'Out of Stock').length,
        nearExpiry: batches.filter(b => expiry(b) === 'Near expiry').length,
        expired: batches.filter(b => expiry(b) === 'Expired').length,
        counts
    })
}))

module.exports = router