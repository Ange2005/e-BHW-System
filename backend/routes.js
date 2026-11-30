const {Op,sequelize,Batch,Administration,Correction,Resident,User,Schedule,wrap,residentIds,fail,today,fields,pick,include,nurse} = require('../medicineShared')
const {status,expiry} = require('../1.5.2/indicators')
module.exports = router => {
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


}
