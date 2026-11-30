const c = require('../../../controllers/residentController')
module.exports = (router, staff) => {
router.post('/', staff, c.create)
router.put('/:id', staff, c.update)
}
