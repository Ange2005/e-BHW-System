const {Op,sequelize,Batch,Administration,Correction,Resident,User,Schedule,wrap,residentIds,fail,today,fields,pick,include,nurse} = require('../medicineShared')
const {status,expiry} = require('../1.5.2/indicators')
module.exports = router => {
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


}
