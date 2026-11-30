const c = require('../../../controllers/residentController')
module.exports = (router, staff) => {
router.get('/', staff, c.list)
router.put('/:id/records/:recordId', staff, c.updateRecord)
}
