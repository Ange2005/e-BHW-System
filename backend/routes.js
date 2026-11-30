const {Op,sequelize,Batch,Administration,Correction,Resident,User,Schedule,wrap,residentIds,fail,today,fields,pick,include,nurse} = require('../medicineShared')
const {status,expiry} = require('../1.5.2/indicators')
module.exports = router => {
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


}
