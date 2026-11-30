const {Op,sequelize,Batch,Administration,Correction,Resident,User,Schedule,wrap,residentIds,fail,today,fields,pick,include,nurse} = require('../medicineShared')
const {status,expiry} = require('../1.5.2/indicators')
module.exports = router => {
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


}
