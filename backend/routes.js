const {Op,sequelize,Batch,Administration,Correction,Resident,User,Schedule,wrap,residentIds,fail,today,fields,pick,include,nurse} = require('../medicineShared')
const {status,expiry} = require('../1.5.2/indicators')
module.exports = router => {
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


}
